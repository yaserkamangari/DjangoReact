from django.db import models
from django.contrib.auth.models import User


class Course(models.Model):
	course_name = models.CharField('نام دوره', max_length=200,primary_key=True)
	class Meta:
		verbose_name = 'دوره'
		verbose_name_plural = 'دوره‌ها'

	def __str__(self):
		return self.course_name


class UserCourse(models.Model):
	username = models.ForeignKey(User, verbose_name='نام کاربری', to_field='username', on_delete=models.CASCADE)
	course_name = models.ForeignKey(Course, verbose_name='نام دوره', to_field='course_name', on_delete=models.CASCADE)

	class Meta:
		unique_together = ('username', 'course_name')
		verbose_name = 'دوره کاربر'
		verbose_name_plural = 'دوره‌های کاربران'


class CourseFile(models.Model):
	file_code = models.AutoField('کد فایل', primary_key=True,auto_created=True)
	course_name = models.ForeignKey(Course, verbose_name='نام دوره', to_field='course_name', on_delete=models.CASCADE)
	file = models.FileField('فایل PDF', upload_to='course_files/')
	title = models.CharField('عنوان فایل', max_length=200)

	class Meta:
		verbose_name = 'فایل دوره'
		verbose_name_plural = 'فایل‌های دوره'

	def __str__(self):
		return self.title

class CourseQuiz(models.Model):
	quiz_code = models.AutoField('کد آزمون', primary_key=True,auto_created=True)
	course_name = models.ForeignKey(Course, verbose_name='نام دوره', to_field='course_name', on_delete=models.CASCADE)
	question = models.TextField('سوال', max_length=600)
	answer1 = models.CharField('گزینه 1', max_length=250)
	answer2 = models.CharField('گزینه 2', max_length=250)
	answer3 = models.CharField('گزینه 3', max_length=250)
	answer4 = models.CharField('گزینه 4', max_length=250)
	correct_answer = models.CharField(
		'پاسخ صحیح',
		max_length=1,
		choices=[('1', 'گزینه 1'), ('2', 'گزینه 2'), ('3', 'گزینه 3'), ('4', 'گزینه 4')]
	)

	class Meta:
		verbose_name = 'آزمون دوره'
		verbose_name_plural = 'آزمون‌های دوره'

	def __str__(self):
		return self.course_name.course_name + ' - ' + self.question


