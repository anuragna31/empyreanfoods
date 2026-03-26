import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/utils";
import { useState } from "react";

const Contact = () => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [formData, setFormData] = useState({
        firstname: "",
        lastname: "",
        email: "",
        phone: "",
        company: "",
        subject: "",
        message: "",
        files: "",
    });

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        // Clear field error when user starts typing
        if (fieldErrors[field]) {
            setFieldErrors(prev => ({
                ...prev,
                [field]: ""
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validation
        const errorMap: Record<string, string> = {};
        const errorMessages: string[] = [];

        if (!formData.firstname) {
            errorMap.firstname = "First name is required";
            errorMessages.push("First name is required");
        }
        if (!formData.lastname) {
            errorMap.lastname = "Last name is required";
            errorMessages.push("Last name is required");
        }
        if (!formData.email) {
            errorMap.email = "Email is required";
            errorMessages.push("Email is required");
        }
        if (!formData.subject) {
            errorMap.subject = "Subject is required";
            errorMessages.push("Subject is required");
        }
        if (!formData.message) {
            errorMap.message = "Message is required";
            errorMessages.push("Message is required");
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
            await api.submitSupport({
                first_name: formData.firstname,
                last_name: formData.lastname,
                email: formData.email,
                phone: formData.phone || null,
                company: formData.company || null,
                subject: formData.subject,
                message: formData.message,
                files: formData.files || null,
            });

            toast({
                title: "Contact Form Submited Successfully",
                description: "Thank you for contacting us we will get back to you within 24-48 hours."
            });

            // Reset form and errors
            setFormData({
                firstname: "",
                lastname: "",
                email: "",
                phone: "",
                company: "",
                subject: "",
                message: "",
                files: "",
            });
            setFieldErrors({});
        } catch (error) {
            console.error('Error form not submited:', error);
            
            // Handle field-specific validation errors
            const errs = (error as any)?.data?.errors;
            const fieldErrorMap: Record<string, string> = {};
            const apiErrorMessages: string[] = [];
            
            if (errs && typeof errs === 'object') {
                // Map API field names to form field names
                const fieldMapping: Record<string, string> = {
                    first_name: 'firstname',
                    last_name: 'lastname',
                    email: 'email',
                    phone: 'phone',
                    company: 'company',
                    subject: 'subject',
                    message: 'message',
                    files: 'files'
                };
                
                Object.entries(errs).forEach(([apiField, messages]) => {
                    const formField = fieldMapping[apiField] || apiField;
                    if (Array.isArray(messages) && messages.length > 0) {
                        fieldErrorMap[formField] = messages[0];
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
                        title: "Submission Failed",
                        description: apiErrorMessages.join(" "),
                        variant: "destructive"
                    });
                } else {
                    toast({
                        title: "Submission Failed",
                        description: getApiErrorMessage(error, "There was an error submitting your application. Please try again."),
                        variant: "destructive"
                    });
                }
            } else {
                toast({
                    title: "Submission Failed",
                    description: getApiErrorMessage(error, "There was an error submitting your application. Please try again."),
                    variant: "destructive"
                });
            }
        } finally {
            setLoading(false);
        }
    };




    return (
        <div className="min-h-screen py-4 sm:py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-8 sm:mb-12 md:mb-16">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 sm:mb-6">Get in Touch</h1>
                    <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto px-4">
                        We're here to help with any questions about our products, wholesale accounts,
                        or special requirements. Reach out and we'll get back to you promptly.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 md:gap-12">
                    {/* Contact Information */}
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-2xl font-bold mb-6">Contact Information</h2>

                            <div className="space-y-6">
                                <Card className="hover:shadow-card transition-all duration-300">
                                    <CardContent className="p-6 flex items-start space-x-4">
                                        <MapPin className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                                        <div>
                                            <h3 className="font-semibold mb-1">Visit Our Store</h3>
                                            <p className="text-muted-foreground">
                                                232, westfield whitfords city <br />
                                                shopping centre, Hillarys, <br />
                                                Western Australia 6025<br />
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="hover:shadow-card transition-all duration-300">
                                    <CardContent className="p-6 flex items-start space-x-4">
                                        <Phone className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                                        <div>
                                            <h3 className="font-semibold mb-1">Call Us</h3>
                                            <p className="text-muted-foreground">
                                                +61 416 258 876<br />
                                                <span className="text-sm">Mon – Sun: 8:00 AM – 9:00 PM</span>
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="hover:shadow-card transition-all duration-300">
                                    <CardContent className="p-6 flex items-start space-x-4">
                                        <Mail className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                                        <div>
                                            <h3 className="font-semibold mb-1">Email Us</h3>
                                            <p className="text-muted-foreground">
                                                sales@empyreanfoods.com<br />
                                                <span className="text-sm">We respond within 4 hours</span>
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="hover:shadow-card transition-all duration-300">
                                    <CardContent className="p-6 flex items-start space-x-4">
                                        <Clock className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                                        <div>
                                            <h3 className="font-semibold mb-1">Business Hours</h3>
                                            <div className="text-muted-foreground text-sm space-y-1">
                                                <p>Monday - Friday: 8:00 AM - 6:00 PM</p>
                                                <p>Saturday: 9:00 AM - 4:00 PM</p>
                                                <p>Sunday: Closed</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <Card className="shadow-premium">
                            <CardHeader className="px-4 sm:px-6 pt-6">
                                <CardTitle className="text-xl sm:text-2xl">Send us a Message</CardTitle>
                                <p className="text-sm sm:text-base text-muted-foreground mt-2">
                                    Fill out the form below and we'll get back to you as soon as possible.
                                </p>
                            </CardHeader>
                            <CardContent className="p-4 sm:p-6 md:p-8">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName">First Name *</Label>
                                            <Input id="firstName" placeholder="Enter your first name" required value={formData.firstname} onChange={(e) => handleInputChange('firstname', e.target.value)} className={fieldErrors.firstname ? "border-red-500" : ""} />
                                            {fieldErrors.firstname && (
                                                <p className="text-sm text-red-600">{fieldErrors.firstname}</p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lastName">Last Name *</Label>
                                            <Input id="lastName" placeholder="Enter your last name" required value={formData.lastname} onChange={(e) => handleInputChange('lastname', e.target.value)} className={fieldErrors.lastname ? "border-red-500" : ""} />
                                            {fieldErrors.lastname && (
                                                <p className="text-sm text-red-600">{fieldErrors.lastname}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email Address *</Label>
                                            <Input id="email" type="email" placeholder="Enter your email" required value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} className={fieldErrors.email ? "border-red-500" : ""} />
                                            {fieldErrors.email && (
                                                <p className="text-sm text-red-600">{fieldErrors.email}</p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Phone Number</Label>
                                            <Input id="phone" placeholder="Enter your phone number" value={formData.phone} onChange={(e) => handleInputChange('phone', e.target.value)} className={fieldErrors.phone ? "border-red-500" : ""} />
                                            {fieldErrors.phone && (
                                                <p className="text-sm text-red-600">{fieldErrors.phone}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="company">Company/Business Name</Label>
                                        <Input id="company" placeholder="Enter your company name (optional)" value={formData.company} onChange={(e) => handleInputChange('company', e.target.value)} className={fieldErrors.company ? "border-red-500" : ""} />
                                        {fieldErrors.company && (
                                            <p className="text-sm text-red-600">{fieldErrors.company}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="subject">Subject *</Label>
                                        <Input id="subject" placeholder="What's this about?" required value={formData.subject} onChange={(e) => handleInputChange('subject', e.target.value)} className={fieldErrors.subject ? "border-red-500" : ""} />
                                        {fieldErrors.subject && (
                                            <p className="text-sm text-red-600">{fieldErrors.subject}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="message">Message *</Label>
                                        <Textarea
                                            id="message"
                                            placeholder="Tell us more about your inquiry, requirements, or questions..."
                                            className={`min-h-[150px] ${fieldErrors.message ? "border-red-500" : ""}`}
                                            required
                                            value={formData.message} onChange={(e) => handleInputChange('message', e.target.value)}
                                        />
                                        {fieldErrors.message && (
                                            <p className="text-sm text-red-600">{fieldErrors.message}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="file">File Upload (Optional)</Label>
                                        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-accent/50 transition-colors">
                                            <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground mb-2">
                                                Drop files here or click to browse
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Support for PDF, DOC, XLS, images (max 10MB)
                                            </p>
                                            <Input
                                                id="file"
                                                type="file"
                                                className="hidden"
                                                multiple
                                                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                                value={formData.files} onChange={(e) => handleInputChange('files', e.target.value)}
                                            />
                                        </div>
                                        {fieldErrors.files && (
                                            <p className="text-sm text-red-600">{fieldErrors.files}</p>
                                        )}
                                    </div>

                                    <Button
                                        size="lg"
                                        className="w-full bg-accent-gradient text-accent-foreground font-semibold py-3"
                                        disabled={loading}
                                    >
                                        {loading ? "Sending..." : "Send Message"}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Map Section */}
                <div className="mt-12 sm:mt-16 md:mt-20">
                    <Card className="shadow-premium overflow-hidden">
                        <CardHeader className="text-center px-4 sm:px-6 pt-6">
                            <CardTitle className="text-xl sm:text-2xl">Find Us</CardTitle>
                            <p className="text-sm sm:text-base text-muted-foreground mt-2">
                                Visit our store for in-person shopping and product consultation.
                            </p>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="bg-muted h-96 flex items-center justify-center">
                                <div className="text-center">
                                    <MapPin className="h-16 w-16 text-accent mx-auto mb-4" />
                                    <h3 className="text-xl font-semibold mb-2">Store Location</h3>
                                    <p className="text-muted-foreground">
                                        232, westfield whitfords city shopping centre, Hillarys, Western Australia 6025
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-2">
                                        Interactive map integration coming soon
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Contact;