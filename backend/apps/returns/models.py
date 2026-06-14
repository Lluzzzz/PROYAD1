from django.db import models
from django.conf import settings
from apps.orders.models import Order, OrderDetail

class ReturnRequest(models.Model):
    ESTADO_CHOICES = (
        ("SOLICITADA", "SOLICITADA"),
        ("EN_REVISION", "EN_REVISION"),
        ("APROBADA", "APROBADA"),
        ("RECHAZADA", "RECHAZADA"),
        ("PRODUCTO_RECIBIDO", "PRODUCTO_RECIBIDO"),
        ("REEMBOLSADA", "REEMBOLSADA"),
        ("CERRADA", "CERRADA"),
    )

    cliente = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="devoluciones")
    pedido = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="devoluciones")
    detalle = models.ForeignKey(OrderDetail, on_delete=models.CASCADE, related_name="devoluciones")
    cantidad = models.PositiveIntegerField()
    motivo = models.TextField()
    estado = models.CharField(max_length=30, choices=ESTADO_CHOICES, default="SOLICITADA")
    monto_estimado = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    observacion_admin = models.TextField(blank=True, default="")
    fecha_solicitud = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Devolucion {self.id} - Pedido {self.pedido_id}"

class Refund(models.Model):
    ESTADO_CHOICES = (
        ("PENDIENTE", "PENDIENTE"),
        ("APROBADO", "APROBADO"),
        ("RECHAZADO", "RECHAZADO"),
        ("PROCESADO", "PROCESADO"),
    )

    devolucion = models.OneToOneField(ReturnRequest, on_delete=models.CASCADE, related_name="reembolso")
    pedido = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="reembolsos")
    monto = models.DecimalField(max_digits=12, decimal_places=2)
    metodo = models.CharField(max_length=80)
    estado = models.CharField(max_length=30, choices=ESTADO_CHOICES, default="PENDIENTE")
    motivo = models.TextField(blank=True, default="")
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Reembolso {self.id} - {self.estado}"