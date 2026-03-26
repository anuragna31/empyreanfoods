import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/utils";
import { User, Mail, Lock, Phone, ArrowRight, Loader2 } from "lucide-react";

const Register = () => {
    const navigate = useNavigate();
    const { signUp, user } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        agreeToTerms: false,
        subscribeNewsletter: false
    });

    // Redirect if already logged in
    if (user) {
        navigate("/");
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
    
        // Validation
        const errorMap: Record<string, string> = {};
        const errorMessages: string[] = [];

        if (!formData.firstName) {
            errorMap.firstName = "First name is required";
            errorMessages.push("First name is required");
        }
        if (!formData.lastName) {
            errorMap.lastName = "Last name is required";
            errorMessages.push("Last name is required");
        }
        if (!formData.email) {
            errorMap.email = "Email is required";
            errorMessages.push("Email is required");
        }
        if (!formData.phone) {
            errorMap.phone = "Phone number is required";
            errorMessages.push("Phone number is required");
        }
        if (!formData.password) {
            errorMap.password = "Password is required";
            errorMessages.push("Password is required");
        }

        if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
            errorMap.confirmPassword = "Passwords do not match";
            errorMessages.push("Passwords do not match");
        }

        if (formData.password && formData.password.length < 6) {
            errorMap.password = "Password must be at least 6 characters long";
            if (!errorMessages.includes("Password must be at least 6 characters long")) {
                errorMessages.push("Password must be at least 6 characters long");
            }
        }

        if (!formData.agreeToTerms) {
            errorMap.agreeToTerms = "You must agree to the Terms of Service to continue";
            errorMessages.push("You must agree to the Terms of Service to continue");
        }

        if (Object.keys(errorMap).length > 0) {
            setFieldErrors(errorMap);
            toast({
                title: "Validation Error",
                description: errorMessages.join(" "),
                variant: "destructive"
            });
            return;
        }

        setLoading(true);
        try {
            const { error } = await signUp(
                formData.email, 
                formData.password, 
                formData.firstName, 
                formData.lastName,
                formData.phone
            );
        
            if (error) {
                // Handle field-specific validation errors from API
                const errs = (error as any)?.data?.errors;
                const fieldErrorMap: Record<string, string> = {};
                const apiErrorMessages: string[] = [];
                
                if (errs && typeof errs === 'object') {
                    // Map API field names to form field names
                    const fieldMapping: Record<string, string> = {
                        first_name: 'firstName',
                        last_name: 'lastName',
                        email: 'email',
                        phone: 'phone',
                        password: 'password'
                    };
                    
                    Object.entries(errs).forEach(([apiField, messages]) => {
                        const formField = fieldMapping[apiField] || apiField;
                        if (Array.isArray(messages) && messages.length > 0) {
                            fieldErrorMap[formField] = messages[0]; // Take first error message
                            apiErrorMessages.push(messages[0]);
                        } else if (typeof messages === 'string') {
                            fieldErrorMap[formField] = messages;
                            apiErrorMessages.push(messages);
                        }
                    });
                    
                    setFieldErrors(fieldErrorMap);

                    // Show toast with all error messages
                    if (apiErrorMessages.length > 0) {
                        toast({
                            title: "Validation Error",
                            description: apiErrorMessages.join(" "),
                            variant: "destructive"
                        });
                    } else {
                        toast({
                            title: "Sign up failed",
                            description: getApiErrorMessage(error, "Failed to create account"),
                            variant: "destructive"
                        });
                    }
                } else {
                    toast({
                        title: "Sign up failed",
                        description: getApiErrorMessage(error, "Failed to create account"),
                        variant: "destructive"
                    });
                }
            } else {
                toast({
                    title: "Account created!",
                    description: "Please check your email to verify your account"
                });
                setFieldErrors({});
                navigate("/login");
            }
        } catch (error) {
            toast({
                title: "Error",
                description: getApiErrorMessage(error),
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
        ...prev,
        [name]: value
        }));
        // Clear field error when user starts typing
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({
                ...prev,
                [name]: ""
            }));
        }
    };

    const handleCheckboxChange = (name: string, checked: boolean) => {
        setFormData(prev => ({
        ...prev,
        [name]: checked
        }));
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-section-bg">
            <div className="max-w-md w-full space-y-8">
                {/* Header */}
                <div className="text-center">
                <Link to="/" className="inline-block">
                    <div className="text-3xl font-bold bg-hero-gradient bg-clip-text text-transparent mb-2">
                    Empyrean Foods
                    </div>
                </Link>
                <h2 className="text-2xl font-bold text-foreground">Create your account</h2>
                <p className="text-muted-foreground">Join thousands of satisfied customers</p>
                </div>

                <Card className="shadow-premium">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-xl text-center">Sign Up</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                        <Label htmlFor="firstName">First name</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                            id="firstName"
                            name="firstName"
                            type="text"
                            placeholder="First name"
                            className={`pl-10 ${fieldErrors.firstName ? "border-red-500" : ""}`}
                            value={formData.firstName}
                            onChange={handleInputChange}
                            required
                            />
                        </div>
                        {fieldErrors.firstName && (
                            <p className="text-sm text-red-600">{fieldErrors.firstName}</p>
                        )}
                        </div>
                        <div className="space-y-2">
                        <Label htmlFor="lastName">Last name</Label>
                        <Input
                            id="lastName"
                            name="lastName"
                            type="text"
                            placeholder="Last name"
                            className={fieldErrors.lastName ? "border-red-500" : ""}
                            value={formData.lastName}
                            onChange={handleInputChange}
                            required
                        />
                        {fieldErrors.lastName && (
                            <p className="text-sm text-red-600">{fieldErrors.lastName}</p>
                        )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="Enter your email"
                            className={`pl-10 ${fieldErrors.email ? "border-red-500" : ""}`}
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                        />
                        </div>
                        {fieldErrors.email && (
                            <p className="text-sm text-red-600">{fieldErrors.email}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone number</Label>
                        <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="phone"
                            name="phone"
                            type="tel"
                            placeholder="Enter your phone number"
                            className={`pl-10 ${fieldErrors.phone ? "border-red-500" : ""}`}
                            value={formData.phone}
                            onChange={handleInputChange}
                            required
                        />
                        </div>
                        {fieldErrors.phone && (
                            <p className="text-sm text-red-600">{fieldErrors.phone}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Create a password"
                            className={`pl-10 ${fieldErrors.password ? "border-red-500" : ""}`}
                            value={formData.password}
                            onChange={handleInputChange}
                            required
                        />
                        </div>
                        {fieldErrors.password && (
                            <p className="text-sm text-red-600">{fieldErrors.password}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm password</Label>
                        <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            placeholder="Confirm your password"
                            className={`pl-10 ${fieldErrors.confirmPassword ? "border-red-500" : ""}`}
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            required
                        />
                        </div>
                        {fieldErrors.confirmPassword && (
                            <p className="text-sm text-red-600">{fieldErrors.confirmPassword}</p>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-start space-x-2">
                        <Checkbox 
                            id="terms" 
                            className={`mt-1 ${fieldErrors.agreeToTerms ? "border-red-500" : ""}`}
                            checked={formData.agreeToTerms}
                            onCheckedChange={(checked) => {
                                handleCheckboxChange('agreeToTerms', checked as boolean);
                                if (fieldErrors.agreeToTerms) {
                                    setFieldErrors(prev => ({
                                        ...prev,
                                        agreeToTerms: ""
                                    }));
                                }
                            }}
                        />
                        <Label htmlFor="terms" className="text-sm leading-5">
                            I agree to the{" "}
                            <Link to="/terms" className="text-accent hover:text-accent/80">
                            Terms of Service
                            </Link>{" "}
                            and{" "}
                            <Link to="/privacy" className="text-accent hover:text-accent/80">
                            Privacy Policy
                            </Link>
                        </Label>
                        </div>
                        {fieldErrors.agreeToTerms && (
                            <p className="text-sm text-red-600">{fieldErrors.agreeToTerms}</p>
                        )}

                        <div className="flex items-start space-x-2">
                        <Checkbox 
                            id="newsletter" 
                            className="mt-1" 
                            checked={formData.subscribeNewsletter}
                            onCheckedChange={(checked) => handleCheckboxChange('subscribeNewsletter', checked as boolean)}
                        />
                        <Label htmlFor="newsletter" className="text-sm leading-5">
                            Subscribe to our newsletter for exclusive offers and updates
                        </Label>
                        </div>
                    </div>

                    <Button 
                        type="submit" 
                        className="w-full bg-accent-gradient text-accent-foreground font-semibold py-2.5"
                        disabled={loading}
                    >
                        {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating Account...
                        </>
                        ) : (
                        <>
                            Create Account
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                        )}
                    </Button>
                    </form>

                    <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <Separator className="w-full" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                    </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                    <Button variant="outline" className="w-full" disabled>
                        <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path
                            fill="currentColor"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                            fill="currentColor"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                            fill="currentColor"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                            fill="currentColor"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                        </svg>
                        Google
                    </Button>
                    <Button variant="outline" className="w-full" disabled>
                        <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path
                            fill="currentColor"
                            d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                        />
                        </svg>
                        Facebook
                    </Button>
                    </div>
                </CardContent>
                </Card>

                <div className="text-center">
                <span className="text-muted-foreground">Already have an account? </span>
                <Link 
                    to="/login" 
                    className="text-accent hover:text-accent/80 font-medium transition-colors"
                >
                    Sign in
                </Link>
                </div>
            </div>
        </div>
    );
};

export default Register;