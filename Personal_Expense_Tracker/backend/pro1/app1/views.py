
import json
import re

from decimal import Decimal, InvalidOperation
from django.http import JsonResponse

from .models import Budget, Transaction
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.http import require_http_methods
from django.middleware.csrf import get_token

from django.views.decorators.csrf import ensure_csrf_cookie


@ensure_csrf_cookie
def csrf_api(request):
    return JsonResponse({
        "csrfToken": get_token(request)
    })


def budget_api(request):

    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "Please login first"},
            status=401
        )

    if request.method == "GET":
        month = request.GET.get("month")

        if not month:
            return JsonResponse(
                {"error": "Please provide a month, e.g. 2026-12"},
                status=400
            )

        budget = Budget.objects.filter(
            user=request.user,
            month=month
        ).first()

        if not budget:
            return JsonResponse({
                "month": month,
                "amount": "0.00"
            })

        return JsonResponse({
            "id": budget.id,
            "month": budget.month,
            "amount": str(budget.amount)
        })

    elif request.method == "POST":
        try:
            data = json.loads(request.body)
            month = data.get("month", "")
            amount = Decimal(str(data.get("amount", "")))

            if not re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])", month):
                return JsonResponse(
                    {"error": "Invalid month format. Use YYYY-MM."},
                    status=400
                )

            if not amount.is_finite() or amount <= 0:
                return JsonResponse(
                    {"error": "Budget must be greater than zero."},
                    status=400
                )

            budget, created = Budget.objects.update_or_create(
                user=request.user,
                month=month,
                defaults={"amount": amount}
            )

            return JsonResponse({
                "message": "Budget saved successfully",
                "id": budget.id,
                "month": budget.month,
                "amount": str(budget.amount)
            }, status=201 if created else 200)

        except (ValueError, TypeError, InvalidOperation):
            return JsonResponse(
                {"error": "Please provide valid budget details."},
                status=400
            )

    return JsonResponse(
        {"error": "Method not allowed"},
        status=405
    )





def transaction_api(request):

    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "Please login first"},
            status=401
        )

    if request.method == "GET":
        transactions = Transaction.objects.filter(
            user=request.user
        ).order_by("-date", "-id")

        data = [
            {
                "id": t.id,
                "type": t.type,
                "title": t.title,
                "amount": str(t.amount),
                "category": t.category,
                "date": t.date.isoformat(),
                "description": t.description,
            }
            for t in transactions
        ]

        return JsonResponse(data, safe=False)

    elif request.method == "POST":
        try:
            data = json.loads(request.body)

            transaction = Transaction.objects.create(
                user=request.user,
                type=data["type"],
                title=data["title"],
                amount=Decimal(str(data["amount"])),
                category=data["category"],
                date=data["date"],
                description=data.get("description", "")
            )

            return JsonResponse({
                "message": "Transaction saved successfully",
                "id": transaction.id
            }, status=201)

        except (ValueError, TypeError, KeyError, InvalidOperation):
            return JsonResponse(
                {"error": "Invalid transaction details"},
                status=400
            )

    elif request.method == "PUT":
        try:
            data = json.loads(request.body)
            transaction_id = data.get("id")

            if not transaction_id:
                return JsonResponse(
                    {"error": "Transaction ID is required"},
                    status=400
                )

            transaction = Transaction.objects.filter(
                id=transaction_id,
                user=request.user
            ).first()

            if not transaction:
                return JsonResponse(
                    {"error": "Transaction not found"},
                    status=404
                )

            transaction.type = data.get("type", transaction.type)
            transaction.title = data.get("title", transaction.title)
            transaction.amount = Decimal(
                str(data.get("amount", transaction.amount))
            )
            transaction.category = data.get(
                "category", transaction.category
            )
            transaction.date = data.get("date", transaction.date)
            transaction.description = data.get(
                "description", transaction.description
            )

            transaction.save()

            return JsonResponse({
                "message": "Transaction updated successfully",
                "id": transaction.id
            })

        except (ValueError, TypeError, InvalidOperation):
            return JsonResponse(
                {"error": "Invalid transaction details"},
                status=400
            )
    
    elif request.method == "DELETE":
        try:
            data = json.loads(request.body)
            transaction_id = data.get("id")

            if not transaction_id:
                return JsonResponse(
                    {"error": "Transaction ID is required"},
                    status=400
                )

            transaction = Transaction.objects.filter(
                id=transaction_id,
                user=request.user
            ).first()

            if not transaction:
                return JsonResponse(
                    {"error": "Transaction not found"},
                    status=404
                )

            transaction.delete()

            return JsonResponse({
                "message": "Transaction deleted successfully"
            })

        except (ValueError, TypeError):
            return JsonResponse(
                {"error": "Invalid transaction details"},
                status=400
            )


    return JsonResponse(
        {"error": "Method not allowed"},
        status=405
    )




def register_api(request):

    if request.method != "POST":
        return JsonResponse(
            {"error": "Method not allowed"},
            status=405
        )

    try:
        data = json.loads(request.body)

        username = data.get("username", "").strip()
        email = data.get("email", "").strip()
        password = data.get("password", "")

        if not username or not email or not password:
            return JsonResponse(
                {"error": "All fields are required"},
                status=400
            )

        if len(password) < 8:
            return JsonResponse(
                {"error": "Password must contain at least 8 characters"},
                status=400
            )

        if User.objects.filter(username=username).exists():
            return JsonResponse(
                {"error": "Username already exists"},
                status=400
            )

        if User.objects.filter(email__iexact=email).exists():
            return JsonResponse(
                {"error": "Email already registered"},
                status=400
            )

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password
        )

        return JsonResponse({
            "message": "Registration successful",
            "user_id": user.id,
            "username": user.username
        }, status=201)

    except (ValueError, TypeError):
        return JsonResponse(
            {"error": "Invalid registration details"},
            status=400
        )



def login_api(request):

    if request.method != "POST":
        return JsonResponse(
            {"error": "Method not allowed"},
            status=405
        )

    try:
        data = json.loads(request.body)

        username = data.get("username", "").strip()
        password = data.get("password", "")

        if not username or not password:
            return JsonResponse(
                {"error": "Username and password are required"},
                status=400
            )

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is None:
            return JsonResponse(
                {"error": "Invalid username or password"},
                status=401
            )

        login(request, user)

        return JsonResponse({
            "message": "Login successful",
            "user_id": user.id,
            "username": user.username
        })

    except (ValueError, TypeError):
        return JsonResponse(
            {"error": "Invalid login details"},
            status=400
        )



def logout_api(request):

    if request.method != "POST":
        return JsonResponse(
            {"error": "Method not allowed"},
            status=405
        )

    logout(request)

    return JsonResponse({
        "message": "Logout successful"
    })


