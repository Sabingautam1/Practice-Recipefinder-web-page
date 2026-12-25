import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import './style.css';

// TheMealDB returns ingredients as strIngredient1..20 / strMeasure1..20
const getIngredients = (meal) =>
    Array.from({ length: 20 }, (_, i) => ({
        name: meal[`strIngredient${i + 1}`]?.trim(),
        measure: meal[`strMeasure${i + 1}`]?.trim(),
    })).filter((ingredient) => ingredient.name);

const getVideoId = (url) => url?.match(/[?&]v=([\w-]+)/)?.[1];

const RecipeInfo = () => {
    const [item, setItem] = useState(null);
    const [status, setStatus] = useState("loading");
    const { MealId } = useParams();

    useEffect(() => {
        let active = true;
        setStatus("loading");
        fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(MealId)}`)
            .then(res => res.json())
            .then(data => {
                if (!active) return;
                const meal = data.meals?.[0] ?? null;
                setItem(meal);
                setStatus(meal ? "ready" : "missing");
            })
            .catch(() => active && setStatus("error"));
        return () => { active = false; };
    }, [MealId]);

    if (status !== "ready") {
        const message = {
            loading: "Loading recipe...",
            missing: "Recipe not found.",
            error: "Could not load this recipe. Please try again.",
        }[status];
        return <div className="main"><p>{message}</p><Link to="/">Back to recipes</Link></div>;
    }

    const videoId = getVideoId(item.strYoutube);

    return (
        <div className="main recipe-page">
            <Link to="/">Back to recipes</Link>
            <h1>{item.strMeal}</h1>
            <p>{[item.strArea, item.strCategory].filter(Boolean).join(" · ")}</p>
            <img className="recipe-photo" src={item.strMealThumb} alt={item.strMeal} />
            <div className="recipe-details">
                <div className="ingredients">
                    <h2>Ingredients</h2>
                    <ul>
                        {getIngredients(item).map((ingredient, index) => (
                            <li key={index}>{[ingredient.measure, ingredient.name].filter(Boolean).join(" ")}</li>
                        ))}
                    </ul>
                </div>
                <div className="instructions">
                    <h2>Instructions</h2>
                    <p>{item.strInstructions}</p>
                </div>
            </div>
            {videoId && (
                <div className="video">
                    <iframe src={`https://www.youtube.com/embed/${videoId}`} title={`${item.strMeal} video`} allowFullScreen />
                </div>
            )}
        </div>
    );
};

export default RecipeInfo;
