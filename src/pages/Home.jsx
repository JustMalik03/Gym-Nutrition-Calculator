
import { Link } from "react-router-dom";
import "../css/Home.css";
import Header from "../components/components.jsx";

/* Title cards for the options*/

function PlanCard({ title, description, imageUrl, link }) {
    return (
        <article className="plan-card">
            <a href={link}>
            <img className="card-image" src={imageUrl} alt={description} /> </a>
            <h2>{title}</h2>
        </article>
    );
}

function Home() {
    return (
        <>
        <Header />
        <main className="home-content">
                <h1 id="welcome">Welcome to FitBalancer!</h1>
                <section className="plan-grid">
                    <PlanCard
                        title="Generate Gym Plan"
                        description="Create a personalized gym plan based on your goals and preferences."
                        imageUrl="/images/gym.jpg"
                        link="/gymplan"
                    />
                    <PlanCard
                        title="Generate Nutrition Plan"
                        description="Get a customized nutrition plan to complement your gym routine."
                        imageUrl="/images/food.jpg"
                        link="/nutritionplan"
                    />
                    <PlanCard
                        title="Track Progress"
                        description="Monitor your fitness journey and track your progress over time."
                        imageUrl="/images/progress.jpg"
                        link="/dashboard"
                    />
                    <PlanCard
                        title="Community Blogs"
                        description="Read and share experiences with our fitness community through blogs."
                        imageUrl="/images/blog.jpg"
                        link="/blogs"
                    />
                </section>
                
            </main>
            </>
    );
}

export default Home;