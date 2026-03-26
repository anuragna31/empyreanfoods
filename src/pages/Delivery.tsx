import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, MapPin, Clock, DollarSign, Package, CheckCircle } from "lucide-react";

const Delivery = () => {
    const deliveryZones = [
        { zone: "Zone 1", areas: "Melbourne CBD, South Yarra, Prahran", fee: "Free", time: "Same Day" },
        { zone: "Zone 2", areas: "Richmond, St Kilda, Port Melbourne", fee: "$9.99", time: "Same Day" },
        { zone: "Zone 3", areas: "Brunswick, Fitzroy, Carlton", fee: "$14.99", time: "Next Day" },
        { zone: "Zone 4", areas: "Outer Melbourne Suburbs", fee: "$19.99", time: "1-2 Days" },
        { zone: "Regional", areas: "Victoria Regional Areas", fee: "$29.99", time: "2-3 Days" },
        { zone: "Interstate", areas: "NSW, QLD, SA, WA, TAS, NT", fee: "$39.99", time: "3-5 Days" },
    ];

    return (
        <div className="min-h-screen py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-5xl font-bold text-foreground mb-6">Delivery & Pickup</h1>
                    <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                        Choose from convenient delivery options or pickup from our Melbourne store.
                        We ensure your products arrive fresh and on time.
                    </p>
                </div>

                {/* Delivery Options */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
                    <Card className="shadow-premium">
                        <CardHeader className="text-center pb-8">
                            <Truck className="h-16 w-16 text-accent mx-auto mb-4" />
                            <CardTitle className="text-2xl">Home Delivery</CardTitle>
                            <p className="text-muted-foreground">
                                Fast, reliable delivery straight to your door across Australia.
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>Temperature-controlled vehicles</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>Real-time tracking</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>Contactless delivery available</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>Free delivery on orders over $200</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-premium">
                        <CardHeader className="text-center pb-8">
                            <MapPin className="h-16 w-16 text-accent mx-auto mb-4" />
                            <CardTitle className="text-2xl">Store Pickup</CardTitle>
                            <p className="text-muted-foreground">
                                Collect your order from our Perth store at your convenience.
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>No delivery fees</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>Order ready in 2 hours</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>Browse more products in-store</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                                <span>Free parking available</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Delivery Zones */}
                {/* <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-12">Delivery Zones & Pricing</h2>
                    <div className="overflow-x-auto">
                        <div className="min-w-full">
                            <div className="grid grid-cols-1 gap-4">
                                {deliveryZones.map((zone, index) => (
                                    <Card key={index} className="hover:shadow-card transition-all duration-300">
                                        <CardContent className="p-6">
                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                                                <div>
                                                    <Badge className="bg-accent text-accent-foreground mb-2">
                                                        {zone.zone}
                                                    </Badge>
                                                    <p className="font-semibold">{zone.areas}</p>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                                                    <span className={zone.fee === "Free" ? "text-accent font-semibold" : ""}>
                                                        {zone.fee}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                                    <span>{zone.time}</span>
                                                </div>
                                                <div className="md:text-right">
                                                    <Button variant="outline" size="sm">
                                                        Check Availability
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </div>
                </div> */}

                {/* Free Delivery Promotion */}
                <Card className="bg-accent/5 border-accent/20 mb-16">
                    <CardContent className="p-12 text-center">
                        <Package className="h-16 w-16 text-accent mx-auto mb-6" />
                        <h2 className="text-3xl font-bold mb-4">Free Delivery Thresholds</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-accent mb-2">$50+</div>
                                <p className="text-muted-foreground">Melbourne Metro Areas</p>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-accent mb-2">$100+</div>
                                <p className="text-muted-foreground">Regional Victoria</p>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-accent mb-2">$150+</div>
                                <p className="text-muted-foreground">Interstate Delivery</p>
                            </div>
                        </div>
                        <p className="text-muted-foreground mt-6 max-w-2xl mx-auto">
                            Wholesale customers enjoy free delivery on all orders over $500, regardless of location.
                        </p>
                    </CardContent>
                </Card>

                {/* Store Pickup Information */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div>
                        <h2 className="text-3xl font-bold mb-8">Store Pickup Details</h2>
                        <Card className="shadow-card">
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <MapPin className="h-6 w-6 text-accent" />
                                    <span>Pickup Location</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="font-semibold">Empyrean Foods Store</p>
                                    <p className="text-muted-foreground">
                                        232, westfield whitfords city <br />
                                        shopping centre, Hillarys, <br />
                                        Western Australia 6025<br />
                                    </p>
                                </div>

                                <div>
                                    <p className="font-semibold mb-2">Pickup Hours:</p>
                                    <div className="text-sm text-muted-foreground space-y-1">
                                        <p>Monday - Friday: 8:00 AM - 6:00 PM</p>
                                        <p>Saturday: 9:00 AM - 4:00 PM</p>
                                        <p>Sunday: Closed</p>
                                    </div>
                                </div>

                                <div>
                                    <p className="font-semibold mb-2">What to Bring:</p>
                                    <ul className="text-sm text-muted-foreground space-y-1">
                                        <li>• Order confirmation email</li>
                                        <li>• Valid photo ID</li>
                                        <li>• Payment method (if not paid online)</li>
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div>
                        <h2 className="text-3xl font-bold mb-8">Delivery Policies</h2>
                        <Card className="shadow-card">
                            <CardContent className="p-8 space-y-6">
                                <div>
                                    <h3 className="font-semibold mb-2">Order Processing</h3>
                                    <p className="text-muted-foreground text-sm">
                                        Orders placed before 2 PM are processed the same day.
                                        Weekend orders are processed on Monday.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold mb-2">Temperature Control</h3>
                                    <p className="text-muted-foreground text-sm">
                                        Temperature-sensitive products are delivered in insulated
                                        packaging with ice packs when required.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold mb-2">Delivery Attempts</h3>
                                    <p className="text-muted-foreground text-sm">
                                        We make up to 3 delivery attempts. If unsuccessful,
                                        items can be collected from our store or rescheduled.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold mb-2">Special Instructions</h3>
                                    <p className="text-muted-foreground text-sm">
                                        Add delivery instructions at checkout for safe drop-off
                                        locations, gate codes, or specific timing requests.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Delivery;