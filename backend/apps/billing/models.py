from django.db import models
from apps.orders.models import Order

class Invoice(models.Model):
    ESTADO_CHOICES = (
        ("PENDIENTE", "PENDIENTE"),
        ("EMITIDA", "EMITIDA"),
        ("ANULADA", "ANULADA"),
        ("REENVIADA", "REENVIADA"),
    )

    pedido = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="factura")
    numero = models.CharField(max_length=50, unique=True)
    monto_total = models.DecimalField(max_digits=12, decimal_places=2)
    impuesto = models.DecimalField(max_digits=12, decimal_places=2)
    estado = models.CharField(max_length=30, choices=ESTADO_CHOICES, default="PENDIENTE")
    fecha_emision = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.numero