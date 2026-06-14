from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ShippingViewSet, ShippingIncidentViewSet

router = DefaultRouter()
router.register(r"shippings", ShippingViewSet, basename="shippings")
router.register(r"shipping-incidents", ShippingIncidentViewSet, basename="shipping-incidents")

urlpatterns = [
    path("", include(router.urls)),
]