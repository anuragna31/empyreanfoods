import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, Truck, DollarSign, Clock, Users, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/utils";

const Wholesale = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    businessName: "",
    abn: "",
    businessType: "",
    yearsInBusiness: "",
    contactName: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    monthlyVolume: "",
    paymentTerms: "",
    categories: "",
    additionalInfo: ""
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
    setLoading(true);

    try {
      const res = await api.submitWholesaleApplication({
            business_name: formData.businessName,
            abn_acn: formData.abn,
            business_type: formData.businessType,
            years_in_business: formData.yearsInBusiness,
            contact_name: formData.contactName,
            email: formData.email,
            phone: formData.phone,
            website: formData.website || null,
            business_address: formData.address,
            monthly_volume: formData.monthlyVolume,
            payment_terms: formData.paymentTerms || null,
            product_categories: formData.categories || null,
            additional_info: formData.additionalInfo || null,
            status: "pending",
        });
                
        // Successful submission
        toast({
          title: res?.message || "Application Submitted Successfully",
          description: "We'll review your wholesale application and get back to you within 24-48 hours."
        });

        // Clear form and errors
        setFormData({
          businessName: "",
          abn: "",
          businessType: "",
          yearsInBusiness: "",
          contactName: "",
          email: "",
          phone: "",
          website: "",
          address: "",
          monthlyVolume: "",
          paymentTerms: "",
          categories: "",
          additionalInfo: ""
        });
        setFieldErrors({});
    } catch (error) {      
        // Handle field-specific validation errors
        const errs = (error as any)?.data?.errors;
        const fieldErrorMap: Record<string, string> = {};
        const errorMessages: string[] = [];
        
        // Map API field names to form field names
        const fieldMapping: Record<string, string> = {
          business_name: 'businessName',
          abn_acn: 'abn',
          business_type: 'businessType',
          years_in_business: 'yearsInBusiness',
          contact_name: 'contactName',
          email: 'email',
          phone: 'phone',
          website: 'website',
          business_address: 'address',
          monthly_volume: 'monthlyVolume',
          payment_terms: 'paymentTerms',
          product_categories: 'categories',
          additional_info: 'additionalInfo'
        };
        
        Object.entries(errs).forEach(([apiField, messages]) => {
          const formField = fieldMapping[apiField] || apiField;
          if (Array.isArray(messages) && messages.length > 0) {
            fieldErrorMap[formField] = messages[0]; // Take first error message
            errorMessages.push(messages[0]);
          } else if (typeof messages === 'string') {
            fieldErrorMap[formField] = messages;
            errorMessages.push(messages);
          }
        });
        
        setFieldErrors(fieldErrorMap);

        // Show single toast with all error messages
        if (errorMessages.length > 0) {
          toast({
            title: "Validation Error",
            description: errorMessages.join(" "),
            variant: "destructive"
          });
        } else {
          // Show generic error message if no field errors
          toast({
            title: "Error",
            description: getApiErrorMessage(error),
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
        {/* Hero Section */}
        <div className="text-center mb-8 sm:mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 sm:mb-6">Wholesale Solutions</h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
            Partner with Empyrean Foods for your bulk purchasing needs. Get access to competitive wholesale prices,
            dedicated support, and reliable supply chains for your business.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8 text-center px-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-accent" />
              <span className="text-sm sm:text-base font-semibold">Competitive Pricing</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-accent" />
              <span className="text-sm sm:text-base font-semibold">Bulk Quantities</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-accent" />
              <span className="text-sm sm:text-base font-semibold">Dedicated Support</span>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-16">
          <Card className="text-center hover:shadow-card transition-all duration-300">
            <CardContent className="p-6 sm:p-8">
              <DollarSign className="h-10 w-10 sm:h-12 sm:w-12 text-accent mx-auto mb-3 sm:mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Better Prices</h3>
              <p className="text-sm sm:text-base text-muted-foreground">Save up to 40% compared to retail prices with our wholesale rates.</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-card transition-all duration-300">
            <CardContent className="p-6 sm:p-8">
              <Truck className="h-10 w-10 sm:h-12 sm:w-12 text-accent mx-auto mb-3 sm:mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Free Delivery</h3>
              <p className="text-sm sm:text-base text-muted-foreground">Complimentary delivery on wholesale orders over $500.</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-card transition-all duration-300">
            <CardContent className="p-6 sm:p-8">
              <Clock className="h-10 w-10 sm:h-12 sm:w-12 text-accent mx-auto mb-3 sm:mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Quick Processing</h3>
              <p className="text-sm sm:text-base text-muted-foreground">Same-day order processing and fast turnaround times.</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-card transition-all duration-300">
            <CardContent className="p-6 sm:p-8">
              <Users className="h-10 w-10 sm:h-12 sm:w-12 text-accent mx-auto mb-3 sm:mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Dedicated Support</h3>
              <p className="text-sm sm:text-base text-muted-foreground">Personal account manager for all your wholesale needs.</p>
            </CardContent>
          </Card>
        </div>

        {/* Wholesale Application Form */}
        <Card className="max-w-4xl mx-auto shadow-premium">
          <CardHeader className="text-center pb-6 sm:pb-8 px-4 sm:px-6">
            <CardTitle className="text-2xl sm:text-3xl font-bold flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-2">
              <Award className="h-6 w-6 sm:h-8 sm:w-8 text-accent" />
              <span>Apply for Wholesale Account</span>
            </CardTitle>
            <p className="text-sm sm:text-base text-muted-foreground mt-3 sm:mt-4">
              Complete the form below to get started with your wholesale account. We'll review your application and get back to you within 24-48 hours.
            </p>
          </CardHeader>

          <CardContent className="p-4 sm:p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Business Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name *</Label>
                  <Input
                    id="businessName"
                    placeholder="Enter your business name"
                    required
                    value={formData.businessName}
                    onChange={(e) => handleInputChange('businessName', e.target.value)}
                    className={fieldErrors.businessName ? "border-red-500" : ""}
                  />
                  {fieldErrors.businessName && (
                    <p className="text-sm text-red-600">{fieldErrors.businessName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="abn">ABN/ACN *</Label>
                  <Input
                    id="abn"
                    placeholder="Enter your ABN or ACN"
                    required
                    value={formData.abn}
                    onChange={(e) => handleInputChange('abn', e.target.value)}
                    className={fieldErrors.abn ? "border-red-500" : ""}
                  />
                  {fieldErrors.abn && (
                    <p className="text-sm text-red-600">{fieldErrors.abn}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="businessType">Business Type *</Label>
                  <Select value={formData.businessType} onValueChange={(value) => handleInputChange('businessType', value)}>
                    <SelectTrigger className={fieldErrors.businessType ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select business type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="restaurant">Restaurant</SelectItem>
                      <SelectItem value="cafe">Cafe</SelectItem>
                      <SelectItem value="retail">Retail Store</SelectItem>
                      <SelectItem value="hotel">Hotel/Resort</SelectItem>
                      <SelectItem value="catering">Catering Service</SelectItem>
                      <SelectItem value="distributor">Distributor</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldErrors.businessType && (
                    <p className="text-sm text-red-600">{fieldErrors.businessType}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yearsInBusiness">Years in Business *</Label>
                  <Select value={formData.yearsInBusiness} onValueChange={(value) => handleInputChange('yearsInBusiness', value)}>
                    <SelectTrigger className={fieldErrors.yearsInBusiness ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select years in business" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-1">0-1 years</SelectItem>
                      <SelectItem value="1-3">1-3 years</SelectItem>
                      <SelectItem value="3-5">3-5 years</SelectItem>
                      <SelectItem value="5-10">5-10 years</SelectItem>
                      <SelectItem value="10+">10+ years</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldErrors.yearsInBusiness && (
                    <p className="text-sm text-red-600">{fieldErrors.yearsInBusiness}</p>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="contactName">Contact Name *</Label>
                  <Input
                    id="contactName"
                    placeholder="Enter contact person name"
                    required
                    value={formData.contactName}
                    onChange={(e) => handleInputChange('contactName', e.target.value)}
                    className={fieldErrors.contactName ? "border-red-500" : ""}
                  />
                  {fieldErrors.contactName && (
                    <p className="text-sm text-red-600">{fieldErrors.contactName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email address"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={fieldErrors.email ? "border-red-500" : ""}
                  />
                  {fieldErrors.email && (
                    <p className="text-sm text-red-600">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    placeholder="Enter phone number"
                    required
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={fieldErrors.phone ? "border-red-500" : ""}
                  />
                  {fieldErrors.phone && (
                    <p className="text-sm text-red-600">{fieldErrors.phone}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    placeholder="Enter website URL (optional)"
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    className={fieldErrors.website ? "border-red-500" : ""}
                  />
                  {fieldErrors.website && (
                    <p className="text-sm text-red-600">{fieldErrors.website}</p>
                  )}
                </div>
              </div>

              
              

              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Address */}
                <div className="space-y-2">
                    <Label htmlFor="address">Business Address *</Label>
                    <Textarea
                    id="address"
                    placeholder="Enter your complete business address"
                    className={`min-h-[80px] ${fieldErrors.address ? "border-red-500" : ""}`}
                    required
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    />
                    {fieldErrors.address && (
                      <p className="text-sm text-red-600">{fieldErrors.address}</p>
                    )}
                </div>
                {/* Purchase Information */}
                <div className="space-y-2">
                  <Label htmlFor="monthlyVolume">Expected Monthly Volume *</Label>
                  <Select value={formData.monthlyVolume} onValueChange={(value) => handleInputChange('monthlyVolume', value)}>
                    <SelectTrigger className={fieldErrors.monthlyVolume ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select expected volume" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="500-1000">$500 - $1,000</SelectItem>
                      <SelectItem value="1000-2500">$1,000 - $2,500</SelectItem>
                      <SelectItem value="2500-5000">$2,500 - $5,000</SelectItem>
                      <SelectItem value="5000-10000">$5,000 - $10,000</SelectItem>
                      <SelectItem value="10000+">$10,000+</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldErrors.monthlyVolume && (
                    <p className="text-sm text-red-600">{fieldErrors.monthlyVolume}</p>
                  )}
                </div>
                {/* <div className="space-y-2">
                  <Label htmlFor="paymentTerms">Preferred Payment Terms</Label>
                  <Select value={formData.paymentTerms} onValueChange={(value) => handleInputChange('paymentTerms', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment terms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cod">Cash on Delivery</SelectItem>
                      <SelectItem value="net7">Net 7 days</SelectItem>
                      <SelectItem value="net14">Net 14 days</SelectItem>
                      <SelectItem value="net30">Net 30 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div> */}
              </div>

              {/* Product Categories of Interest */}
              <div className="space-y-2">
                <Label htmlFor="categories">Product Categories of Interest</Label>
                <Textarea
                  id="categories"
                  placeholder="List the product categories you're most interested in (e.g., Nuts, Spices, Chocolates, etc.)"
                  className={`min-h-[80px] ${fieldErrors.categories ? "border-red-500" : ""}`}
                  value={formData.categories}
                  onChange={(e) => handleInputChange('categories', e.target.value)}
                />
                {fieldErrors.categories && (
                  <p className="text-sm text-red-600">{fieldErrors.categories}</p>
                )}
              </div>

              {/* Additional Information */}
              <div className="space-y-2">
                <Label htmlFor="additionalInfo">Additional Information</Label>
                <Textarea
                  id="additionalInfo"
                  placeholder="Any additional information about your business or specific requirements..."
                  className={`min-h-[100px] ${fieldErrors.additionalInfo ? "border-red-500" : ""}`}
                  value={formData.additionalInfo}
                  onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                />
                {fieldErrors.additionalInfo && (
                  <p className="text-sm text-red-600">{fieldErrors.additionalInfo}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="text-center pt-6">
                <Button
                  type="submit"
                  size="lg"
                  className="bg-accent-gradient text-accent-foreground font-semibold px-12 py-3 shadow-lg"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit Application"}
                </Button>
                <p className="text-sm text-muted-foreground mt-4">
                  By submitting this form, you agree to our terms and conditions for wholesale accounts.
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">What are the minimum order requirements?</h3>
                <p className="text-muted-foreground">
                  Our minimum wholesale order is $500. This ensures cost-effective delivery and processing
                  while maintaining competitive pricing for your business.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">How long does application approval take?</h3>
                <p className="text-muted-foreground">
                  Most applications are reviewed and approved within 24-48 hours. Complex applications
                  may take up to 5 business days for full processing.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">Do you offer credit terms?</h3>
                <p className="text-muted-foreground">
                  Yes, we offer various payment terms including Net 7, Net 14, and Net 30 days
                  based on your business profile and credit assessment.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">What delivery areas do you cover?</h3>
                <p className="text-muted-foreground">
                  We deliver nationwide across Australia. Delivery times and costs vary by location,
                  with free delivery available on orders over $500.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wholesale;