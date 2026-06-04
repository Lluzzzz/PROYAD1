from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = [
            "id",
            "nombre",
            "correo",
            "telefono",
            "direccion",
            "password",
            "rol",
            "estado",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "fecha_creacion"]

    def validate_correo(self, value):
        if self.instance is None and User.objects.filter(correo=value).exists():
            raise serializers.ValidationError("El correo ya esta registrado")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, **validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)

        for key, value in validated_data.items():
            setattr(instance, key, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "nombre",
            "correo",
            "telefono",
            "direccion",
            "password",
            "rol",
        ]

    def validate_correo(self, value):
        if User.objects.filter(correo=value).exists():
            raise serializers.ValidationError("El correo ya esta registrado")
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = "correo"

    def validate(self, attrs):
        data = super().validate(attrs)

        data["user"] = {
            "id": self.user.id,
            "nombre": self.user.nombre,
            "correo": self.user.correo,
            "rol": self.user.rol,
            "estado": self.user.estado,
        }

        return data