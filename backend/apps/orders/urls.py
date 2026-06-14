from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AddressViewSet, CartViewSet, CartItemViewSet, OrderViewSet, CheckoutView

router = DefaultRouter()
router.register(r"addresses", AddressViewSet, basename="addresses")
router.register(r"cart", CartViewSet, basename="cart")
router.register(r"cart-items", CartItemViewSet, basename="cart-items")
router.register(r"orders", OrderViewSet, basename="orders")

urlpatterns = [
    path("", include(router.urls)),
    path("checkout/", CheckoutView.as_view()),
]