import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/utils";
import { Mail, ArrowRight, Loader2, CheckCircle } from "lucide-react";
import api from "@/lib/api";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast({
        title: "Missing information",
        description: "Please enter your email address",
        variant: "destructive"
      });
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFieldErrors({ email: "Please enter a valid email address" });
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await api.forgetPassword(email);

      if (response) {
        setSubmitted(true);
        toast({
          title: "Email sent!",
          description: "Please check your email for password reset instructions"
        });
      }
    } catch (error) {
      // Handle field-specific validation errors
      const errs = (error as any)?.data?.errors;
      if (errs && typeof errs === 'object') {
        const fieldErrorMap: Record<string, string> = {};

        Object.entries(errs).forEach(([apiField, messages]) => {
          if (Array.isArray(messages) && messages.length > 0) {
            fieldErrorMap[apiField] = messages[0]; // Take first error message
          } else if (typeof messages === 'string') {
            fieldErrorMap[apiField] = messages;
          }
        });

        setFieldErrors(fieldErrorMap);
      }

      toast({
        title: "Request failed",
        description: getApiErrorMessage(error),
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setEmail(value);
    // Clear field error when user starts typing
    if (fieldErrors.email) {
      setFieldErrors(prev => ({
        ...prev,
        email: ""
      }));
    }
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
          <h2 className="text-2xl font-bold text-foreground">
            {submitted ? "Check your email" : "Reset your password"}
          </h2>
          <p className="text-muted-foreground mt-2">
            {submitted
              ? "We've sent you an email with instructions to reset your password"
              : "Enter your email address and we'll send you a link to reset your password"
            }
          </p>
        </div>

        {submitted ? (
          <Card className="shadow-premium">
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl text-center">Email sent successfully</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-center">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>

              <div className="space-y-3 text-center">
                <p className="text-sm text-foreground">
                  We've sent a password reset link to <span className="font-semibold">{email}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Check your email and follow the instructions. The link will expire in 24 hours.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Didn't receive the email?</p>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setEmail("");
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Try another email
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-premium">
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl text-center">Forgot Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email address"
                      className={`pl-10 ${fieldErrors.email ? "border-red-500" : ""}`}
                      value={email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-sm text-red-600">{fieldErrors.email}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-accent-gradient text-accent-foreground font-semibold py-2.5"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="text-center">
          <span className="text-muted-foreground">Remember your password? </span>
          <Link
            to="/login"
            className="text-accent hover:text-accent/80 font-medium transition-colors"
          >
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
