from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.rol == "ADMIN"

class IsCliente(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.rol == "CLIENTE"

class IsLogistica(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.rol == "LOGISTICA"

class IsAdminOrLogistica(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.rol in ["ADMIN", "LOGISTICA"]

class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.rol == "ADMIN"