from django.contrib import admin
from .models import Category, Currency, Language, Product

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["id", "nombre", "estado", "fecha_creacion"]
    search_fields = ["nombre"]
    list_filter = ["estado"]

@admin.register(Currency)
class CurrencyAdmin(admin.ModelAdmin):
    list_display = ["id", "codigo", "nombre", "tipo_cambio", "estado"]
    search_fields = ["codigo", "nombre"]
    list_filter = ["estado"]

@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ["id", "codigo", "nombre", "estado"]
    search_fields = ["codigo", "nombre"]
    list_filter = ["estado"]

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["id", "sku", "nombre", "categoria", "precio_base", "stock", "estado"]
    search_fields = ["sku", "nombre"]
    list_filter = ["categoria", "estado"]