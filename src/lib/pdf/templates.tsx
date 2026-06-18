import React from "react";
import { Document, Page, Text, View, StyleSheet, Font, Image } from "@react-pdf/renderer";
import type { WorkoutPlanData, MealPlanData, GroceryListData, OnboardingData } from "@/types";

// Register a font - use built-in Helvetica (always available in react-pdf)
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 11,
    color: "#1a1a1a",
  },
  header: {
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: "#16a34a",
    paddingBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    color: "#16a34a",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: "#15803d",
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 4,
  },
  dayCard: {
    marginBottom: 14,
    backgroundColor: "#f9fafb",
    padding: 12,
    borderRadius: 8,
  },
  dayTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: "#15803d",
    marginBottom: 6,
  },
  exerciseRow: {
    flexDirection: "row",
    marginBottom: 3,
    fontSize: 10,
  },
  exerciseName: {
    width: "40%",
    fontWeight: 500,
  },
  exerciseSets: {
    width: "15%",
  },
  exerciseReps: {
    width: "15%",
  },
  exerciseRest: {
    width: "30%",
  },
  mealRow: {
    marginBottom: 8,
    backgroundColor: "#f9fafb",
    padding: 8,
    borderRadius: 4,
  },
  mealLabel: {
    fontWeight: 700,
    fontSize: 10,
    color: "#15803d",
    marginBottom: 2,
  },
  mealName: {
    fontSize: 10,
  },
  macroRow: {
    flexDirection: "row",
    marginTop: 3,
  },
  macroItem: {
    fontSize: 9,
    color: "#666",
    marginRight: 12,
  },
  grocerySection: {
    marginBottom: 12,
  },
  groceryCategory: {
    fontSize: 12,
    fontWeight: 700,
    color: "#15803d",
    marginBottom: 4,
  },
  groceryItem: {
    fontSize: 10,
    marginBottom: 2,
    paddingLeft: 12,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 8,
    color: "#999",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 10,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 15,
  },
  infoItem: {
    width: "33%",
    marginBottom: 6,
    fontSize: 10,
  },
  infoLabel: {
    color: "#666",
    fontWeight: 500,
  },
  infoValue: {
    fontWeight: 700,
  },
  notes: {
    fontSize: 10,
    color: "#555",
    lineHeight: 1.5,
  },
});

// PDF Document Props
interface FitCoachPDFProps {
  type: "workout" | "meal" | "grocery" | "full";
  userInfo: {
    name?: string;
    age?: number;
    gender?: string;
    height?: number;
    weight?: number;
    goal?: string;
  };
  workoutPlan?: WorkoutPlanData;
  mealPlan?: MealPlanData;
  groceryList?: GroceryListData;
  macros?: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
}

export const FitCoachPDF: React.FC<FitCoachPDFProps> = ({
  type,
  userInfo,
  workoutPlan,
  mealPlan,
  groceryList,
  macros,
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>FitCoach AI Pro</Text>
        <Text style={styles.subtitle}>
          {type === "workout" && "Personalized Workout Plan"}
          {type === "meal" && "Custom Meal Plan"}
          {type === "grocery" && "Weekly Grocery List"}
          {type === "full" && "Complete Fitness Report"}
        </Text>
      </View>

      {/* User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Client Profile</Text>
        <View style={styles.infoGrid}>
          {userInfo.name && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Name: </Text>
              <Text style={styles.infoValue}>{userInfo.name}</Text>
            </View>
          )}
          {userInfo.age && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Age: </Text>
              <Text style={styles.infoValue}>{userInfo.age}</Text>
            </View>
          )}
          {userInfo.gender && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Gender: </Text>
              <Text style={styles.infoValue}>{userInfo.gender}</Text>
            </View>
          )}
          {userInfo.height && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Height: </Text>
              <Text style={styles.infoValue}>{userInfo.height} cm</Text>
            </View>
          )}
          {userInfo.weight && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Weight: </Text>
              <Text style={styles.infoValue}>{userInfo.weight} kg</Text>
            </View>
          )}
          {userInfo.goal && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Goal: </Text>
              <Text style={styles.infoValue}>{userInfo.goal}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Macros */}
      {macros && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Nutrition Target</Text>
          <View style={styles.macroRow}>
            <Text style={styles.macroItem}>Calories: {macros.calories}</Text>
            <Text style={styles.macroItem}>Protein: {macros.protein_g}g</Text>
            <Text style={styles.macroItem}>Carbs: {macros.carbs_g}g</Text>
            <Text style={styles.macroItem}>Fat: {macros.fat_g}g</Text>
          </View>
        </View>
      )}

      {/* Workout Plan */}
      {(type === "workout" || type === "full") && workoutPlan && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Workout Plan</Text>

          {workoutPlan.warmup_routine && (
            <View style={{ marginBottom: 10 }}>
              <Text style={{ fontWeight: 700, fontSize: 11, color: "#15803d", marginBottom: 2 }}>Warmup</Text>
              <Text style={styles.notes}>{workoutPlan.warmup_routine}</Text>
            </View>
          )}

          {workoutPlan.weekly_schedule.map((day, i) => (
            <View key={i} style={styles.dayCard}>
              <Text style={styles.dayTitle}>{day.day} — {day.focus}</Text>
              <View style={{ flexDirection: "row", marginBottom: 4, fontSize: 9, color: "#666", borderBottomWidth: 1, borderBottomColor: "#e5e7eb", paddingBottom: 2 }}>
                <Text style={{ width: "40%" }}>Exercise</Text>
                <Text style={{ width: "15%" }}>Sets</Text>
                <Text style={{ width: "15%" }}>Reps</Text>
                <Text style={{ width: "30%" }}>Rest</Text>
              </View>
              {day.exercises.map((ex, j) => (
                <View key={j} style={styles.exerciseRow}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseSets}>{ex.sets}</Text>
                  <Text style={styles.exerciseReps}>{ex.reps}</Text>
                  <Text style={styles.exerciseRest}>{ex.rest}</Text>
                </View>
              ))}
            </View>
          ))}

          {workoutPlan.cooldown_routine && (
            <View style={{ marginBottom: 10 }}>
              <Text style={{ fontWeight: 700, fontSize: 11, color: "#15803d", marginBottom: 2 }}>Cooldown</Text>
              <Text style={styles.notes}>{workoutPlan.cooldown_routine}</Text>
            </View>
          )}

          {workoutPlan.mobility_work && (
            <View style={{ marginBottom: 10 }}>
              <Text style={{ fontWeight: 700, fontSize: 11, color: "#15803d", marginBottom: 2 }}>Mobility Work</Text>
              <Text style={styles.notes}>{workoutPlan.mobility_work}</Text>
            </View>
          )}

          {workoutPlan.progression_plan && (
            <View style={{ marginBottom: 10 }}>
              <Text style={{ fontWeight: 700, fontSize: 11, color: "#15803d", marginBottom: 2 }}>Progression Plan</Text>
              <Text style={styles.notes}>{workoutPlan.progression_plan}</Text>
            </View>
          )}

          {workoutPlan.cardio_recommendations && (
            <View style={{ marginBottom: 10 }}>
              <Text style={{ fontWeight: 700, fontSize: 11, color: "#15803d", marginBottom: 2 }}>Cardio</Text>
              <Text style={styles.notes}>{workoutPlan.cardio_recommendations}</Text>
            </View>
          )}

          {workoutPlan.notes && (
            <Text style={styles.notes}>{workoutPlan.notes}</Text>
          )}
        </View>
      )}

      {/* Meal Plan */}
      {(type === "meal" || type === "full") && mealPlan && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meal Plan</Text>

          {mealPlan.daily_plans.map((day, i) => (
            <View key={i} style={styles.dayCard}>
              <Text style={styles.dayTitle}>{day.day}</Text>

              <View style={styles.mealRow}>
                <Text style={styles.mealLabel}>Breakfast</Text>
                <Text style={styles.mealName}>{day.breakfast.name} — {day.breakfast.portion}</Text>
                <View style={styles.macroRow}>
                  <Text style={styles.macroItem}>{day.breakfast.calories} cal</Text>
                  <Text style={styles.macroItem}>P: {day.breakfast.protein_g}g</Text>
                  <Text style={styles.macroItem}>C: {day.breakfast.carbs_g}g</Text>
                  <Text style={styles.macroItem}>F: {day.breakfast.fat_g}g</Text>
                </View>
              </View>

              <View style={styles.mealRow}>
                <Text style={styles.mealLabel}>Snack</Text>
                <Text style={styles.mealName}>{day.snack1.name} — {day.snack1.portion}</Text>
              </View>

              <View style={styles.mealRow}>
                <Text style={styles.mealLabel}>Lunch</Text>
                <Text style={styles.mealName}>{day.lunch.name} — {day.lunch.portion}</Text>
              </View>

              <View style={styles.mealRow}>
                <Text style={styles.mealLabel}>Snack</Text>
                <Text style={styles.mealName}>{day.snack2.name} — {day.snack2.portion}</Text>
              </View>

              <View style={styles.mealRow}>
                <Text style={styles.mealLabel}>Dinner</Text>
                <Text style={styles.mealName}>{day.dinner.name} — {day.dinner.portion}</Text>
              </View>

              <View style={styles.macroRow}>
                <Text style={{ fontSize: 10, fontWeight: 700, color: "#15803d" }}>Daily Total: </Text>
                <Text style={styles.macroItem}>{day.total.calories} cal</Text>
                <Text style={styles.macroItem}>P: {day.total.protein_g}g</Text>
                <Text style={styles.macroItem}>C: {day.total.carbs_g}g</Text>
                <Text style={styles.macroItem}>F: {day.total.fat_g}g</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Grocery List */}
      {(type === "grocery" || type === "full") && groceryList && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grocery List</Text>

          {groceryList.protein?.length > 0 && (
            <View style={styles.grocerySection}>
              <Text style={styles.groceryCategory}>🥩 Protein</Text>
              {groceryList.protein.map((item, i) => (
                <Text key={i} style={styles.groceryItem}>• {item.name} — {item.quantity}{item.notes ? ` (${item.notes})` : ""}</Text>
              ))}
            </View>
          )}

          {groceryList.vegetables?.length > 0 && (
            <View style={styles.grocerySection}>
              <Text style={styles.groceryCategory}>🥦 Vegetables</Text>
              {groceryList.vegetables.map((item, i) => (
                <Text key={i} style={styles.groceryItem}>• {item.name} — {item.quantity}</Text>
              ))}
            </View>
          )}

          {groceryList.fruit?.length > 0 && (
            <View style={styles.grocerySection}>
              <Text style={styles.groceryCategory}>🍎 Fruit</Text>
              {groceryList.fruit.map((item, i) => (
                <Text key={i} style={styles.groceryItem}>• {item.name} — {item.quantity}</Text>
              ))}
            </View>
          )}

          {groceryList.carbohydrates?.length > 0 && (
            <View style={styles.grocerySection}>
              <Text style={styles.groceryCategory}>🌾 Carbohydrates</Text>
              {groceryList.carbohydrates.map((item, i) => (
                <Text key={i} style={styles.groceryItem}>• {item.name} — {item.quantity}</Text>
              ))}
            </View>
          )}

          {groceryList.healthy_fats?.length > 0 && (
            <View style={styles.grocerySection}>
              <Text style={styles.groceryCategory}>🥑 Healthy Fats</Text>
              {groceryList.healthy_fats.map((item, i) => (
                <Text key={i} style={styles.groceryItem}>• {item.name} — {item.quantity}</Text>
              ))}
            </View>
          )}

          {groceryList.seasonings?.length > 0 && (
            <View style={styles.grocerySection}>
              <Text style={styles.groceryCategory}>🧂 Seasonings</Text>
              {groceryList.seasonings.map((item, i) => (
                <Text key={i} style={styles.groceryItem}>• {item.name} — {item.quantity}</Text>
              ))}
            </View>
          )}

          {groceryList.notes && (
            <View style={{ marginTop: 10 }}>
              <Text style={{ fontWeight: 700, fontSize: 10, color: "#15803d", marginBottom: 2 }}>Notes</Text>
              <Text style={styles.notes}>{groceryList.notes}</Text>
            </View>
          )}
        </View>
      )}

      {/* Footer */}
      <Text style={styles.footer}>
        Generated by FitCoach AI Pro — Your AI-Powered Fitness Coach
      </Text>
    </Page>
  </Document>
);