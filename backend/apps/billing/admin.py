from django.contrib import admin
from .models import Invoice

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ["id", "pedido", "numero", "monto_total", "impuesto", "estado", "fecha_emision"]
    search_fields = ["numero"]
    list_filter = ["estado"]