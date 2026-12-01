import math

import torch
from torch import Tensor, nn
from torch.nn import functional as F


class NoseEmbeddingModel(nn.Module):
    """TinyViT backbone producing a normalized 512-dimensional embedding."""

    def __init__(self, model_name: str = "tiny_vit_21m_224", pretrained: bool = True):
        super().__init__()
        try:
            import timm
        except ImportError as exc:
            raise RuntimeError("Install ML dependencies with `uv sync --project ml`") from exc

        self.backbone = timm.create_model(
            model_name,
            pretrained=pretrained,
            num_classes=512,
        )

    def forward(self, images: Tensor) -> Tensor:
        embeddings = self.backbone(images)
        embeddings = nn.functional.normalize(embeddings, p=2, dim=1)
        return embeddings


class ArcFaceHead(nn.Module):
    """Additive angular margin classification head."""

    def __init__(
        self,
        embedding_dim: int,
        num_classes: int,
        scale: float = 64.0,
        margin: float = 0.50,
    ):
        super().__init__()
        self.embedding_dim = embedding_dim
        self.num_classes = num_classes
        self.scale = scale
        self.margin = margin
        self.register_buffer("cos_margin", torch.tensor(math.cos(margin)))
        self.register_buffer("sin_margin", torch.tensor(math.sin(margin)))
        self.register_buffer("cos_threshold", torch.tensor(math.cos(math.pi - margin)))
        self.register_buffer(
            "margin_correction",
            torch.tensor(math.sin(math.pi - margin) * margin),
        )
        self.weight = nn.Parameter(torch.empty(num_classes, embedding_dim))
        nn.init.xavier_uniform_(self.weight)

    def forward(self, embeddings: Tensor, labels: Tensor) -> Tensor:
        cosine = F.linear(F.normalize(embeddings), F.normalize(self.weight))
        cosine = cosine.clamp(-1.0 + 1e-7, 1.0 - 1e-7)
        sine = torch.sqrt(torch.clamp(1.0 - cosine.square(), min=1e-7))
        target = cosine * self.cos_margin - sine * self.sin_margin
        target = torch.where(
            cosine > self.cos_threshold,
            target,
            cosine - self.margin_correction,
        )
        one_hot = torch.zeros_like(cosine)
        one_hot.scatter_(1, labels.unsqueeze(1), 1.0)
        logits = (cosine * (1.0 - one_hot) + target * one_hot) * self.scale
        return logits
