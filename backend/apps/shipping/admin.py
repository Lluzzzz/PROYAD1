from django.contrib import admin
from .models import Shipping

@admin.register(Shipping)
class ShippingAdmin(admin.ModelAdmin):
    list_display = ["id", "pedido", "operador", "tracking", "pais_destino", "costo", "estado"]
    search_fields = ["tracking", "operador", "pais_destino"]
    list_filter = ["estado", "pais_destino"]