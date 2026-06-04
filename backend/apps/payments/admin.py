from django.contrib import admin
from .models import Payment

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["id", "pedido", "metodo", "monto", "moneda", "estado", "fecha_pago"]
    search_fields = ["token_transaccion", "metodo", "moneda"]
    list_filter = ["estado", "metodo"]