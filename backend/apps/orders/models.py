from django.db import models
from django.conf import settings
from apps.catalog.models import Product, Currency, Country, ShippingRule, TaxRule

class Address(models.Model):
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="direcciones")
    pais = models.CharField(max_length=80)
    ciudad = models.CharField(max_length=80)
    direccion = models.CharField(max_length=255)
    codigo_postal = models.CharField(max_length=30, blank=True, null=True)
    telefono = models.CharField(max_length=30)
    estado = models.BooleanField(default=True)

    def __str__(self):
        return self.direccion

class Cart(models.Model):
    usuario = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="carrito")
    moneda = models.ForeignKey(Currency, on_delete=models.PROTECT, null=True, blank=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Carrito {self.usuario.correo}"

    @property
    def subtotal(self):
        total = 0
        for item in self.items.all():
            total += item.subtotal
        return total

class CartItem(models.Model):
    carrito = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    producto = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="items_carrito")
    cantidad = models.PositiveIntegerField(default=1)

    class Meta:
        unique_together = ("carrito", "producto")

    def __str__(self):
        return f"{self.producto.nombre} x {self.cantidad}"

    @property
    def precio_unitario(self):
        if self.carrito.moneda:
            return self.producto.precio_base * self.carrito.moneda.tipo_cambio
        return self.producto.precio_base

    @property
    def subtotal(self):
        return self.precio_unitario * self.cantidad

class Order(models.Model):
    ESTADO_CHOICES = (
        ("PENDIENTE", "PENDIENTE"),
        ("PAGADO", "PAGADO"),
        ("EN_PREPARACION", "EN_PREPARACION"),
        ("DESPACHADO", "DESPACHADO"),
        ("ENTREGADO", "ENTREGADO"),
        ("CANCELADO", "CANCELADO"),
        ("DEVUELTO", "DEVUELTO"),
    )

    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="pedidos")
    direccion = models.ForeignKey(Address, on_delete=models.PROTECT, related_name="pedidos", null=True, blank=True)
    moneda = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name="pedidos")
    regla_envio = models.ForeignKey(ShippingRule, on_delete=models.PROTECT, null=True, blank=True)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    costo_envio = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    impuesto = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    estado = models.CharField(max_length=30, choices=ESTADO_CHOICES, default="PENDIENTE")
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Pedido {self.id}"

class OrderDetail(models.Model):
    pedido = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="detalles")
    producto = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="detalles_pedido")
    cantidad = models.PositiveIntegerField()
    precio_unitario = models.DecimalField(max_digits=12, decimal_places=2)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return f"{self.producto.nombre} x {self.cantidad}"

class OrderStatusHistory(models.Model):
    pedido = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="historial")
    estado_anterior = models.CharField(max_length=30, blank=True, null=True)
    estado_nuevo = models.CharField(max_length=30)
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    descripcion = models.CharField(max_length=255)
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Pedido {self.pedido.id} - {self.estado_nuevo}"