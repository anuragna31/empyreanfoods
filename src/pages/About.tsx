import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Award, Users, Leaf, Phone } from "lucide-react";
import ceoImage from "@/assets/images/ceo.png";

const About = () => {
    return (
        <div className="min-h-screen py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Hero Section */}
                <div className="text-center mb-16">
                    <h1 className="text-5xl font-bold text-foreground mb-6">About Empyrean Foods</h1>
                    <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                        Our story began with a simple mission: to provide premium quality foods at transparent prices,
                        whether you need retail quantities or wholesale volumes.
                    </p>
                </div>

                {/* Values Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    <Card className="text-center hover:shadow-card transition-all duration-300">
                        <CardContent className="p-8">
                            <Heart className="h-12 w-12 text-accent mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">Quality First</h3>
                            <p className="text-muted-foreground">Every product is carefully selected and tested for premium quality.</p>
                        </CardContent>
                    </Card>

                    <Card className="text-center hover:shadow-card transition-all duration-300">
                        <CardContent className="p-8">
                            <Award className="h-12 w-12 text-accent mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">Transparency</h3>
                            <p className="text-muted-foreground">No hidden fees, no surprises. Clear pricing for everyone.</p>
                        </CardContent>
                    </Card>

                    <Card className="text-center hover:shadow-card transition-all duration-300">
                        <CardContent className="p-8">
                            <Users className="h-12 w-12 text-accent mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">Community</h3>
                            <p className="text-muted-foreground">Supporting local businesses and building lasting relationships.</p>
                        </CardContent>
                    </Card>

                    <Card className="text-center hover:shadow-card transition-all duration-300">
                        <CardContent className="p-8">
                            <Leaf className="h-12 w-12 text-accent mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">Sustainability</h3>
                            <p className="text-muted-foreground">Committed to ethical sourcing and environmental responsibility.</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Story Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
                    <div>
                        <Badge className="mb-4 bg-accent text-accent-foreground">Our Story</Badge>
                        <h2 className="text-3xl font-bold mb-6">From Passion to Purpose</h2>
                        <div className="space-y-4 text-muted-foreground">
                            <p>
                                Founded in 2018, Empyrean Foods started as a small family business with a big dream:
                                to bridge the gap between retail and wholesale food purchasing, making premium products
                                accessible to everyone.
                            </p>
                            <p>
                                What began as a local initiative has grown into a trusted partner for restaurants,
                                cafes, retailers, and home cooks across Australia. Our commitment to quality and
                                transparency has remained unchanged.
                            </p>
                            <p>
                                Today, we proudly serve thousands of customers, from home bakers buying a few kilograms
                                of premium nuts to large restaurants sourcing bulk spices. Every order, big or small,
                                receives the same level of care and attention.
                            </p>
                        </div>
                    </div>
                    <div className="relative">
                        <img
                            src="/api/placeholder/600/400"
                            alt="Empyrean Foods warehouse and team"
                            className="rounded-lg shadow-premium w-full"
                        />
                    </div>
                </div>

                {/* Team Section */}
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold mb-12">Meet Our Team</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <Card className="hover:shadow-card transition-all duration-300">
                            <CardContent className="p-8 text-center">
                                <img
                                    src={ceoImage}
                                    alt="Chirag Paramar"
                                    className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                                />
                                <h3 className="text-xl font-semibold mb-2">Chirag Paramar</h3>
                                {/* <p className="text-muted-foreground">
                                    With 15 years in the food industry, Chirag Paramar leads our mission to make quality food accessible.
                                </p> */}
                                <a href="mailto:chiragparmar817@gmail.com">
                                    <h4 className="text-sm font-semibold mb-2 text-accent">
                                        <span className="underline">chiragparmar817@gmail.com</span>
                                    </h4>
                                </a>
                                <a href="tel:+919265367295">
                                    <h4 className="text-sm font-semibold mb-2 text-accent">
                                        <span className="underline">+919265367295</span>
                                    </h4>
                                </a>
                            </CardContent>
                        </Card>

                        {/* <Card className="hover:shadow-card transition-all duration-300">
                            <CardContent className="p-8 text-center">
                                <img
                                    src="/api/placeholder/200/200"
                                    alt="Michael Chen"
                                    className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                                />
                                <h3 className="text-xl font-semibold mb-2">Michael Chen</h3>
                                <p className="text-accent mb-2">Head of Procurement</p>
                                <p className="text-muted-foreground">
                                    Michael ensures we source only the finest products from trusted suppliers worldwide.
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="hover:shadow-card transition-all duration-300">
                            <CardContent className="p-8 text-center">
                                <img
                                    src="/api/placeholder/200/200"
                                    alt="Emma Rodriguez"
                                    className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                                />
                                <h3 className="text-xl font-semibold mb-2">Emma Rodriguez</h3>
                                <p className="text-accent mb-2">Customer Success Manager</p>
                                <p className="text-muted-foreground">
                                    Emma leads our customer service team, ensuring every interaction exceeds expectations.
                                </p>
                            </CardContent>
                        </Card> */}
                    </div>
                </div>

                {/* Stats Section */}
                <div className="bg-section-bg rounded-2xl p-12 text-center">
                    <h2 className="text-3xl font-bold mb-12">Our Impact</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div>
                            <div className="text-4xl font-bold text-accent mb-2">5,000+</div>
                            <p className="text-muted-foreground">Happy Customers</p>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-accent mb-2">500+</div>
                            <p className="text-muted-foreground">Premium Products</p>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-accent mb-2">50+</div>
                            <p className="text-muted-foreground">Trusted Suppliers</p>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-accent mb-2">6</div>
                            <p className="text-muted-foreground">Years of Excellence</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;