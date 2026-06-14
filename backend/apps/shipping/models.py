from django.db import models
from django.conf import settings
from apps.orders.models import Order

class Shipping(models.Model):
    ESTADO_CHOICES = (
        ("SIN_GUIA", "SIN_GUIA"),
        ("GUIA_GENERADA", "GUIA_GENERADA"),
        ("RECOGIDO_POR_OPERADOR", "RECOGIDO_POR_OPERADOR"),
        ("EN_TRANSITO", "EN_TRANSITO"),
        ("EN_ADUANA", "EN_ADUANA"),
        ("RETENIDO", "RETENIDO"),
        ("EN_REPARTO", "EN_REPARTO"),
        ("ENTREGADO", "ENTREGADO"),
        ("NO_ENTREGADO", "NO_ENTREGADO"),
        ("DEVUELTO", "DEVUELTO"),
    )

    pedido = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="envio")
    operador = models.CharField(max_length=120)
    tracking = models.CharField(max_length=120, unique=True)
    pais_destino = models.CharField(max_length=100)
    costo = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    estado = models.CharField(max_length=40, choices=ESTADO_CHOICES, default="SIN_GUIA")
    ubicacion_actual = models.CharField(max_length=180, blank=True, default="")
    fecha_estimada_entrega = models.DateField(null=True, blank=True)
    observacion = models.TextField(blank=True, default="")
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.tracking

class ShippingStatusHistory(models.Model):
    envio = models.ForeignKey(Shipping, on_delete=models.CASCADE, related_name="historial")
    estado_anterior = models.CharField(max_length=40, null=True, blank=True)
    estado_nuevo = models.CharField(max_length=40)
    ubicacion = models.CharField(max_length=180, blank=True, default="")
    observacion = models.TextField(blank=True, default="")
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.envio.tracking} - {self.estado_nuevo}"

class ShippingIncident(models.Model):
    TIPO_CHOICES = (
        ("PAQUETE_RETENIDO", "PAQUETE_RETENIDO"),
        ("DIRECCION_INCORRECTA", "DIRECCION_INCORRECTA"),
        ("DEMORA_OPERADOR", "DEMORA_OPERADOR"),
        ("PRODUCTO_DANADO", "PRODUCTO_DANADO"),
        ("CLIENTE_AUSENTE", "CLIENTE_AUSENTE"),
        ("PEDIDO_DEVUELTO", "PEDIDO_DEVUELTO"),
    )

    envio = models.ForeignKey(Shipping, on_delete=models.CASCADE, related_name="incidencias")
    tipo = models.CharField(max_length=60, choices=TIPO_CHOICES)
    descripcion = models.TextField()
    resuelta = models.BooleanField(default=False)
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_resolucion = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.tipo} - {self.envio.tracking}"