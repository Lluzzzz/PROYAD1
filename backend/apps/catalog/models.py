from django.db import models
from django.conf import settings

class Country(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    codigo = models.CharField(max_length=10, unique=True)
    estado = models.BooleanField(default=True)

    def __str__(self):
        return self.nombre

class Category(models.Model):
    nombre = models.CharField(max_length=120, unique=True)
    descripcion = models.TextField(blank=True, null=True)
    estado = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nombre

class Currency(models.Model):
    codigo = models.CharField(max_length=10, unique=True)
    nombre = models.CharField(max_length=80)
    tipo_cambio = models.DecimalField(max_digits=12, decimal_places=6)
    estado = models.BooleanField(default=True)

    def __str__(self):
        return self.codigo

class ExchangeRateHistory(models.Model):
    moneda_origen = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name="historial_origen")
    moneda_destino = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name="historial_destino")
    tipo_cambio = models.DecimalField(max_digits=12, decimal_places=6)
    fecha_vigencia = models.DateTimeField(auto_now_add=True)
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.moneda_origen.codigo} a {self.moneda_destino.codigo}"

class Language(models.Model):
    codigo = models.CharField(max_length=10, unique=True)
    nombre = models.CharField(max_length=80)
    estado = models.BooleanField(default=True)

    def __str__(self):
        return self.nombre

class Product(models.Model):
    categoria = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="productos")
    sku = models.CharField(max_length=40, unique=True)
    nombre = models.CharField(max_length=150)
    descripcion = models.TextField()
    imagen = models.ImageField(upload_to="productos/", blank=True, null=True)
    precio_base = models.DecimalField(max_digits=12, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    stock_minimo = models.PositiveIntegerField(default=5)
    peso = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    volumen = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    estado = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nombre

    @property
    def stock_bajo(self):
        return self.stock <= self.stock_minimo

class ProductTranslation(models.Model):
    producto = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="traducciones")
    idioma = models.ForeignKey(Language, on_delete=models.PROTECT, related_name="traducciones_producto")
    nombre = models.CharField(max_length=150)
    descripcion = models.TextField()
    estado = models.BooleanField(default=True)

    class Meta:
        unique_together = ("producto", "idioma")

    def __str__(self):
        return f"{self.producto.sku} - {self.idioma.codigo}"

class TaxRule(models.Model):
    pais = models.ForeignKey(Country, on_delete=models.PROTECT, related_name="reglas_impuesto")
    porcentaje = models.DecimalField(max_digits=5, decimal_places=2)
    descripcion = models.CharField(max_length=200)
    estado = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.pais.nombre} - {self.porcentaje}%"

class ShippingRule(models.Model):
    pais = models.ForeignKey(Country, on_delete=models.PROTECT, related_name="reglas_envio")
    operador = models.CharField(max_length=120)
    modalidad = models.CharField(max_length=80)
    costo_base = models.DecimalField(max_digits=12, decimal_places=2)
    costo_por_kg = models.DecimalField(max_digits=12, decimal_places=2)
    tiempo_estimado = models.CharField(max_length=80)
    estado = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.operador} - {self.pais.nombre}"