from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CountryViewSet, CategoryViewSet, CurrencyViewSet, ExchangeRateHistoryViewSet, LanguageViewSet, ProductViewSet, ProductTranslationViewSet, TaxRuleViewSet, ShippingRuleViewSet

router = DefaultRouter()
router.register(r"countries", CountryViewSet, basename="countries")
router.register(r"categories", CategoryViewSet, basename="categories")
router.register(r"currencies", CurrencyViewSet, basename="currencies")
router.register(r"exchange-rate-history", ExchangeRateHistoryViewSet, basename="exchange-rate-history")
router.register(r"languages", LanguageViewSet, basename="languages")
router.register(r"products", ProductViewSet, basename="products")
router.register(r"product-translations", ProductTranslationViewSet, basename="product-translations")
router.register(r"tax-rules", TaxRuleViewSet, basename="tax-rules")
router.register(r"shipping-rules", ShippingRuleViewSet, basename="shipping-rules")

urlpatterns = [
    path("", include(router.urls)),
]