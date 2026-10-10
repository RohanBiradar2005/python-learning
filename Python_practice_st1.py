#Q1: Your First Program
#Write a program that prints:Hello, World! Welcome to Python.

print("Hello, World! Welcome to Python")
#Q2: Print a Poem
#Write a program that prints the following poem using a single print() statement:
print("Twinkle, twinkle, little star,\n\tHow I wonder what you are!\n\t\tUp above the world so high,\n\t\tLike a diamond in the sky.\nTwinkle, twinkle, little star,\n\tHow I wonder what you are!")
#Q3: Variables & Data Types
'''Create variables to store: - Your name (string)
- Your age (integer)
- Your height in meters (float)
- A boolean value representing whether you are a student
Print all of them in one line'''
name ="Rohan"
age =21
height = 1.75
is_student = True
print("my name is:",name,"my age is:",age,"my height is:",height, "I am a student:",is_student)
#Q4: Typecasting Practice
#You are given a string:num = "45"
#Convert it into an integer and add 10 to it. Print the result.
num = "45"
print("int(45) + 10=",int(45)+10)
print(type(int(num)))
#Q5: Taking User Input
'''Write a program that:
Asks the user for their favorite food.
Prints:Wow! I also like <food>.
'''
food = input("Enter your favorite food: ")
print("wow! I also like", food)
#Q6: Simple Calculator
'''Write a program that:
Takes two numbers as input from the user
Prints their sum, difference, product, and quotient.
'''
num1 = input("Enter first number: ")
num2 = input("Enter second number: ")
print("Sum:", int(num1) + int(num2))
print("Difference:", int(num1) - int(num2))
print("Product:", int(num1) * int(num2))
print("Quotient:", int(num1) / int(num2))
#Q7: Escape Sequences
#Print the following output using escape sequences:
print('Harry Said, "python is awesome!"\n This is on a new line.\nThis is a tab\there')
'''Q8: Operator Challenge
Write a program that:
Takes an integer as input from the user.
Prints the square and cube of that number.'''
num = int(input("Enter an integer: "))
print("Square of", num, "is", num**2)   
print("Cube of", num, "is", num**3)
'''Q9: Quick Quiz (True/False)
Mark True or False:
Python code must always end with a semicolon ; .
The # symbol is used for comments in Python.
"123" and 123 are the same in Python.
The * operator is used for multiplication.
\n creates a new line.
Variables in Python can start with numbers.
int("10") + 5 gives 15 .'''
print("Python code must always end with a semicolon ; . - False")
print("The # symbol is used for comments in Python. - True")
print("\"123\" and 123 are the same in Python. - False")
print("The * operator is used for multiplication. - True")
print("\\n creates a new line. - True")
print("Variables in Python can start with numbers. - False")
print("int(\"10\") + 5 gives 15 . - True")