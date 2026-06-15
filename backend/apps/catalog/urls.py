from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CountryViewSet,
    CategoryViewSet,
    CurrencyViewSet,
    LanguageViewSet,
    ProductViewSet,
    TaxRuleViewSet,
    ShippingRuleViewSet,
    ExchangeRateHistoryViewSet,
    ProductTranslationViewSet,
)

router = DefaultRouter()
router.register(r"countries", CountryViewSet, basename="countries")
router.register(r"categories", CategoryViewSet, basename="categories")
router.register(r"currencies", CurrencyViewSet, basename="currencies")
router.register(r"languages", LanguageViewSet, basename="languages")
router.register(r"products", ProductViewSet, basename="products")
router.register(r"tax-rules", TaxRuleViewSet, basename="tax-rules")
router.register(r"shipping-rules", ShippingRuleViewSet, basename="shipping-rules")
router.register(r"exchange-rates", ExchangeRateHistoryViewSet, basename="exchange-rates")
router.register(r"translations", ProductTranslationViewSet, basename="translations")

urlpatterns = [
    path("", include(router.urls)),
]