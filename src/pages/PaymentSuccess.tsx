import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getApiErrorMessage } from '@/lib/utils';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const PayerID = searchParams.get("PayerID");
    const token = searchParams.get("token");
    const navigate = useNavigate();
    const { user } = useAuth();
    const { clearCart } = useCart();
    const [processing, setProcessing] = useState(true);


    useEffect(() => {
        const processOrder = async () => {
            if (!sessionId && !PayerID && !token) {
                navigate("/");
                return;
            }

            try {
                // Clear the cart after successful payment
                try {
                    await clearCart();
                } catch (error) {
                    console.warn('Warning: Failed to clear cart, but payment was successful:', error);
                    // Don't fail the entire flow if cart clearing fails
                }

                // toast.success("Payment successful! Your order has been placed.");
                setProcessing(false);
            } catch (error) {
                console.error("Error processing order:", error);
                toast.error(getApiErrorMessage(error, "There was an error processing your order. Please contact support."));
                setProcessing(false);
            }
        };

        processOrder();
    }, [sessionId, user, clearCart, navigate]);

    if (processing) {
        return (
            <div className="container max-w-2xl mx-auto py-12">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Loader2 className="h-6 w-6 animate-spin" />
                            Processing your order...
                        </CardTitle>
                        <CardDescription>Please wait while we confirm your payment</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    return (
        <div className="container max-w-2xl mx-auto py-12">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="h-6 w-6" />
                        Payment Successful!
                    </CardTitle>
                    <CardDescription>
                        Thank you for your order. You will receive a confirmation email shortly.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Your order has been successfully placed and is being processed. You can view your order history in your account page.
                    </p>
                    <div className="flex gap-4">
                        {user && (
                            <Button onClick={() => navigate("/account?tab=orders")}>
                                View Orders
                            </Button>
                        )}
                        <Button variant={user ? "outline" : "default"} onClick={() => navigate("/")}>
                            Continue Shopping
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default PaymentSuccess;
