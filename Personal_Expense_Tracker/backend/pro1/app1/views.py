
import json
import re
from django.conf import settings
import secrets

from decimal import Decimal, InvalidOperation
from django.http import JsonResponse
from django.utils.dateparse import parse_date
from django.utils import timezone
from .models import Budget, Transaction, Category, AdminProfile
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

        if not re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])", month):
            return JsonResponse(
                {"error": "Invalid month format. Use YYYY-MM."},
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

            transaction_type = data.get("type")
            title = str(data.get("title", "")).strip()
            category = str(data.get("category", "")).strip()
            amount = Decimal(str(data.get("amount", "")))
            transaction_date = parse_date(data.get("date", ""))

            if transaction_type not in ["income", "expense"]:
                return JsonResponse(
                    {"error": "Invalid transaction type"}, status=400
                )

            if not title or not category:
                return JsonResponse(
                    {"error": "Title and category are required"}, status=400
                )

            if not amount.is_finite() or amount <= 0:
                return JsonResponse(
                    {"error": "Amount must be greater than zero"}, status=400
                )

            if transaction_date is None:
                return JsonResponse(
                    {"error": "Invalid date format. Use YYYY-MM-DD"}, status=400
                )

            if transaction_date > timezone.localdate():
                return JsonResponse(
                    {"error": "Future dates are not allowed"},
                    status=400
                )    

            transaction = Transaction.objects.create(
                user=request.user,
                type=transaction_type,
                title=title,
                amount=amount,
                category=category,
                date=transaction_date,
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

            new_type = data.get("type", transaction.type)
            new_title = str(data.get("title", transaction.title)).strip()
            new_category = str(data.get("category", transaction.category)).strip()
            new_amount = Decimal(str(data.get("amount", transaction.amount)))
            new_date = parse_date(data.get("date", transaction.date.isoformat()))

            if new_type not in ["income", "expense"]:
                return JsonResponse({"error": "Invalid transaction type"}, status=400)

            if not new_title or not new_category:
                return JsonResponse({"error": "Title and category are required"}, status=400)

            if not new_amount.is_finite() or new_amount <= 0:
                return JsonResponse({"error": "Amount must be greater than zero"}, status=400)

            if new_date is None:
                return JsonResponse({"error": "Invalid date format. Use YYYY-MM-DD"}, status=400)

            if new_date > timezone.localdate():
                return JsonResponse(
                    {"error": "Future dates are not allowed"},
                    status=400
                )

            transaction.type = new_type
            transaction.title = new_title
            transaction.amount = new_amount
            transaction.category = new_category
            transaction.date = new_date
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


@require_http_methods(["GET"])
def profile_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Please login first"}, status=401)

    is_admin = AdminProfile.objects.filter(
        user=request.user
    ).exists()

    return JsonResponse({
        "id": request.user.id,
        "username": request.user.username,
        "email": request.user.email,
        "full_name": request.user.get_full_name(),
        "is_admin": is_admin
    })

@require_http_methods(["POST"])
def admin_register_api(request):
    try:
        data = json.loads(request.body)

        username = data.get("username", "").strip()
        email = data.get("email", "").strip()
        password = data.get("password", "")
        admin_code = data.get("admin_code", "")

        if not secrets.compare_digest(
            admin_code,
            settings.ADMIN_REGISTRATION_CODE
        ):
            return JsonResponse(
                {"error": "Invalid admin registration code"},
                status=403
            )

        if not username or not email or not password:
            return JsonResponse(
                {"error": "All fields are required"},
                status=400
            )

        if len(password) < 8:
            return JsonResponse(
                {"error": "Password must be at least 8 characters"},
                status=400
            )

        if User.objects.filter(username=username).exists():
            return JsonResponse(
                {"error": "Username already exists"},
                status=400
            )

        if User.objects.filter(email=email).exists():
            return JsonResponse(
                {"error": "Email already exists"},
                status=400
            )

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password
        )

        AdminProfile.objects.create(user=user)

        return JsonResponse({
            "message": "Admin registration successful",
            "id": user.id,
            "username": user.username
        }, status=201)

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON"},
            status=400
        )


@require_http_methods(["POST"])
def admin_login_api(request):
    try:
        data = json.loads(request.body)

        username = data.get("username", "").strip()
        password = data.get("password", "")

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

        if not AdminProfile.objects.filter(user=user).exists():
            return JsonResponse(
                {"error": "You are not authorized as Admin"},
                status=403
            )

        login(request, user)

        return JsonResponse({
            "message": "Admin login successful",
            "id": user.id,
            "username": user.username,
            "is_admin": True
        })

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON"},
            status=400
        )


@require_http_methods(["GET"])
def admin_dashboard_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Please login first"}, status=401)

    if not AdminProfile.objects.filter(user=request.user).exists():
        return JsonResponse({"error": "Admin access denied"}, status=403)

    return JsonResponse({
        "total_users": User.objects.count(),
        "total_transactions": Transaction.objects.count(),
        "total_categories": Category.objects.count(),
    })


@require_http_methods(["GET"])
def admin_users_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Please login first"}, status=401)

    if not AdminProfile.objects.filter(user=request.user).exists():
        return JsonResponse({"error": "Admin access denied"}, status=403)

    users = User.objects.all().order_by("-date_joined")

    user_list = []

    for user in users:
        user_list.append({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "date_joined": user.date_joined.strftime("%Y-%m-%d"),
            "is_active": user.is_active
        })

    return JsonResponse({"users": user_list})


@require_http_methods(["POST"])
def admin_toggle_user_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Please login first"}, status=401)

    if not AdminProfile.objects.filter(user=request.user).exists():
        return JsonResponse({"error": "Admin access denied"}, status=403)

    try:
        data = json.loads(request.body)

        user_id = data.get("user_id")
        is_active = data.get("is_active")

        if not user_id or not isinstance(is_active, bool):
            return JsonResponse({"error": "Invalid data"}, status=400)

        user = User.objects.get(id=user_id)

        if user.id == request.user.id:
            return JsonResponse(
                {"error": "You cannot deactivate your own account"},
                status=400
            )

        user.is_active = is_active
        user.save()

        return JsonResponse({
            "message": "User status updated successfully",
            "is_active": user.is_active
        })

    except User.DoesNotExist:
        return JsonResponse({"error": "User not found"}, status=404)

    except (ValueError, json.JSONDecodeError):
        return JsonResponse({"error": "Invalid JSON"}, status=400)


def category_api(request):

    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "Please login first."},
            status=401
        )

    # GET: View all categories
    if request.method == "GET":

        defaults = {
            "income": ["Salary", "Freelance", "Business", "Gift", "Other"],
            "expense": [
                "Food", "Transport", "Shopping", "Bills",
                "Health", "Education", "Entertainment", "Other"
            ]
        }

        if not Category.objects.filter(user=request.user).exists():
            for category_type, names in defaults.items():
                for name in names:
                    Category.objects.get_or_create(
                        user=request.user,
                        type=category_type,
                        name=name
                    )
                    
        income = list(
            Category.objects.filter(
                user=request.user,
                type="income"
            ).order_by("id").values("id", "name")
        )

        expense = list(
            Category.objects.filter(
                user=request.user,
                type="expense"
            ).order_by("id").values("id", "name")
        )

        return JsonResponse({
            "income": income,
            "expense": expense
        })

    # Read JSON data
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse(
            {"error": "Invalid JSON data."},
            status=400
        )

    # POST: Add category
    if request.method == "POST":

        category_type = data.get("type")
        name = data.get("name", "").strip()

        if category_type not in ["income", "expense"]:
            return JsonResponse(
                {"error": "Invalid category type."},
                status=400
            )

        if not name:
            return JsonResponse(
                {"error": "Category name is required."},
                status=400
            )

        if Category.objects.filter(
            user=request.user,
            type=category_type,
            name__iexact=name
        ).exists():
            return JsonResponse(
                {"error": "Category already exists."},
                status=400
            )

        category = Category.objects.create(
            user=request.user,
            type=category_type,
            name=name
        )

        return JsonResponse({
            "message": "Category added successfully.",
            "id": category.id,
            "name": category.name,
            "type": category.type
        }, status=201)

    # PUT: Edit category
    if request.method == "PUT":

        category_id = data.get("id")
        name = data.get("name", "").strip()

        if not category_id or not name:
            return JsonResponse(
                {"error": "Category ID and name are required."},
                status=400
            )

        category = Category.objects.filter(
            id=category_id,
            user=request.user
        ).first()

        if not category:
            return JsonResponse(
                {"error": "Category not found."},
                status=404
            )

        if Category.objects.filter(
            user=request.user,
            type=category.type,
            name__iexact=name
        ).exclude(id=category.id).exists():
            return JsonResponse(
                {"error": "Category already exists."},
                status=400
            )

        category.name = name
        category.save()

        return JsonResponse({
            "message": "Category updated successfully.",
            "id": category.id,
            "name": category.name,
            "type": category.type
        })

    # DELETE: Delete category
    if request.method == "DELETE":

        category_id = data.get("id")

        if not category_id:
            return JsonResponse(
                {"error": "Category ID is required."},
                status=400
            )

        category = Category.objects.filter(
            id=category_id,
            user=request.user
        ).first()

        if not category:
            return JsonResponse(
                {"error": "Category not found."},
                status=404
            )

        category.delete()

        return JsonResponse({
            "message": "Category deleted successfully."
        })
