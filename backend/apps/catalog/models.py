from django.db import models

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
    peso = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    estado = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nombre