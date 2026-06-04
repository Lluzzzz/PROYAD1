from django.contrib import admin
from .models import Address, Order, OrderDetail

class OrderDetailInline(admin.TabularInline):
    model = OrderDetail
    extra = 0

@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "pais", "ciudad", "telefono", "estado"]
    search_fields = ["pais", "ciudad", "telefono", "usuario__correo"]
    list_filter = ["pais", "estado"]

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "moneda", "subtotal", "costo_envio", "impuesto", "total", "estado", "fecha_creacion"]
    search_fields = ["usuario__correo"]
    list_filter = ["estado", "moneda"]
    inlines = [OrderDetailInline]