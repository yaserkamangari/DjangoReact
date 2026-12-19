from django.urls import path
from . import views
from rest_framework_simplejwt.views import (TokenObtainPairView,TokenRefreshView)
urlpatterns = [
    path('files/', views.user_courses_and_files, name='send_cuser_file'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('update/', views.UserProfileView.as_view(), name='user-update'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change-password'),
    path('quizzes/', views.user_quizzes, name='send_user_quizzes'),
]