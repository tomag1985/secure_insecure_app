# secure_insecure_app

Application developed for the midterm of CM2025 Cyber Security.

The goal is to demonstrate two vulnerabilities in a form developed in Node.js and how we were able to resolve them.

The form has two buttons, one called "Vulnerable login" and the other "Secure login".

If we enter "alice" as the username and ' OR ''=' as the password in the first button, we can see the information for all users. This means that this part of the form is vulnerable to SQL injection.

On the other hand, if we enter the credentials for the user "hack" (username and password), a popup will appear stating that we have been hacked. This demonstrates that our form is vulnerable to XSS scripting.

If we attempt this using the secure login button, in the first case, we will receive a login failure message, as we are preventing this type of attack and the user in question cannot be found. In the second case, we will be able to see the user's secret_name (which will contain a script tag). This way, we are preventing both attacks.