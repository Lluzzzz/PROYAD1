from django.urls import path
from .views import (
    AnalyticsSummaryView,
    LoyalCustomersView,
    BestSellingProductsView,
    MostReturnedProductsView,
    SalesByMonthView,
    OrdersByStatusView,
    PaymentsByStatusView,
    ShippingsByStatusView,
    ReturnsByStatusView,
    RefundsByStatusView,
    ShippingIncidentsByTypeView,
    LowStockProductsView,
)

urlpatterns = [
    path("analytics/summary/", AnalyticsSummaryView.as_view()),
    path("analytics/loyal-customers/", LoyalCustomersView.as_view()),
    path("analytics/best-selling-products/", BestSellingProductsView.as_view()),
    path("analytics/most-returned-products/", MostReturnedProductsView.as_view()),
    path("analytics/sales-by-month/", SalesByMonthView.as_view()),
    path("analytics/orders-by-status/", OrdersByStatusView.as_view()),
    path("analytics/payments-by-status/", PaymentsByStatusView.as_view()),
    path("analytics/shippings-by-status/", ShippingsByStatusView.as_view()),
    path("analytics/returns-by-status/", ReturnsByStatusView.as_view()),
    path("analytics/refunds-by-status/", RefundsByStatusView.as_view()),
    path("analytics/shipping-incidents-by-type/", ShippingIncidentsByTypeView.as_view()),
    path("analytics/low-stock-products/", LowStockProductsView.as_view()),
]