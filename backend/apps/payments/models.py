from django.db import models
from apps.orders.models import Order

class Payment(models.Model):
    ESTADO_CHOICES = (
        ("PENDIENTE", "PENDIENTE"),
        ("APROBADO", "APROBADO"),
        ("RECHAZADO", "RECHAZADO"),
        ("VENCIDO", "VENCIDO"),
        ("EN_REVISION", "EN_REVISION"),
        ("REEMBOLSADO", "REEMBOLSADO"),
    )

    pedido = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="pago")
    metodo = models.CharField(max_length=80)
    monto = models.DecimalField(max_digits=12, decimal_places=2)
    moneda = models.CharField(max_length=10)
    token_transaccion = models.CharField(max_length=120, unique=True)
    estado = models.CharField(max_length=30, choices=ESTADO_CHOICES, default="PENDIENTE")
    fecha_pago = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.token_transaccion