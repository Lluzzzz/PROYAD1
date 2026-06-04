from django.db import models
from apps.orders.models import Order

class Shipping(models.Model):
    ESTADO_CHOICES = (
        ("SIN_GUIA", "SIN_GUIA"),
        ("PREPARADO", "PREPARADO"),
        ("DESPACHADO", "DESPACHADO"),
        ("EN_TRANSITO", "EN_TRANSITO"),
        ("RETENIDO", "RETENIDO"),
        ("ENTREGADO", "ENTREGADO"),
        ("DEVUELTO", "DEVUELTO"),
    )

    pedido = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="envio")
    operador = models.CharField(max_length=120)
    tracking = models.CharField(max_length=80, unique=True)
    pais_destino = models.CharField(max_length=80)
    costo = models.DecimalField(max_digits=12, decimal_places=2)
    estado = models.CharField(max_length=30, choices=ESTADO_CHOICES, default="SIN_GUIA")
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.tracking