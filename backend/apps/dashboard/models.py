from django.db import models
from django.conf import settings

class Audit(models.Model):
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    tabla = models.CharField(max_length=80)
    accion = models.CharField(max_length=80)
    descripcion = models.TextField()
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.tabla} - {self.accion}"