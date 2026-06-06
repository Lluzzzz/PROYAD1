from django.contrib import admin
from .models import Address, Cart, CartItem, Order, OrderDetail, OrderStatusHistory

class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0

class OrderDetailInline(admin.TabularInline):
    model = OrderDetail
    extra = 0

class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0

@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "pais", "ciudad", "telefono", "estado"]
    search_fields = ["pais__nombre", "ciudad", "telefono", "usuario__correo"]
    list_filter = ["pais", "estado"]

@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "moneda", "fecha_actualizacion"]
    search_fields = ["usuario__correo"]
    inlines = [CartItemInline]

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "moneda", "subtotal", "costo_envio", "impuesto", "total", "estado", "fecha_creacion"]
    search_fields = ["usuario__correo"]
    list_filter = ["estado", "moneda"]
    inlines = [OrderDetailInline, OrderStatusHistoryInline]