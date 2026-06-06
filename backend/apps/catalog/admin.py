from django.contrib import admin
from .models import Country, Category, Currency, ExchangeRateHistory, Language, Product, ProductTranslation, TaxRule, ShippingRule

@admin.register(Country)
class CountryAdmin(admin.ModelAdmin):
    list_display = ["id", "nombre", "codigo", "estado"]
    search_fields = ["nombre", "codigo"]
    list_filter = ["estado"]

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

@admin.register(ExchangeRateHistory)
class ExchangeRateHistoryAdmin(admin.ModelAdmin):
    list_display = ["id", "moneda_origen", "moneda_destino", "tipo_cambio", "fecha_vigencia", "usuario"]
    search_fields = ["moneda_origen__codigo", "moneda_destino__codigo"]

@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ["id", "codigo", "nombre", "estado"]
    search_fields = ["codigo", "nombre"]
    list_filter = ["estado"]

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["id", "sku", "nombre", "categoria", "precio_base", "stock", "stock_minimo", "stock_bajo", "estado"]
    search_fields = ["sku", "nombre"]
    list_filter = ["categoria", "estado"]

@admin.register(ProductTranslation)
class ProductTranslationAdmin(admin.ModelAdmin):
    list_display = ["id", "producto", "idioma", "nombre", "estado"]
    search_fields = ["producto__sku", "nombre"]
    list_filter = ["idioma", "estado"]

@admin.register(TaxRule)
class TaxRuleAdmin(admin.ModelAdmin):
    list_display = ["id", "pais", "porcentaje", "descripcion", "estado"]
    search_fields = ["pais__nombre", "descripcion"]
    list_filter = ["pais", "estado"]

@admin.register(ShippingRule)
class ShippingRuleAdmin(admin.ModelAdmin):
    list_display = ["id", "pais", "operador", "modalidad", "costo_base", "costo_por_kg", "tiempo_estimado", "estado"]
    search_fields = ["pais__nombre", "operador", "modalidad"]
    list_filter = ["pais", "operador", "estado"]