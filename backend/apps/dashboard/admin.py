from django.contrib import admin
from .models import Audit

@admin.register(Audit)
class AuditAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "tabla", "accion", "fecha"]
    search_fields = ["tabla", "accion", "descripcion", "usuario__correo"]
    list_filter = ["tabla", "accion"]