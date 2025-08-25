# import streamlit as st
# import json
# import csv
# import random
# import os
# from datetime import datetime

# # --- CONFIGURATION ---
# # Set the number of questions you want to ask each user
# NUM_QUESTIONS_TO_ASK = 20

# # --- HELPER FUNCTIONS ---

# # Helper function to load and sample questions from the JSON file
# def load_questions():
#     try:
#         with open('questions.json', 'r') as file:
#             all_questions = json.load(file)
#             # Make sure there are enough questions to choose from
#             if len(all_questions) < NUM_QUESTIONS_TO_ASK:
#                 st.warning(f"Warning: There are only {len(all_questions)} questions available, but {NUM_QUESTIONS_TO_ASK} were requested. All questions will be used.")
#                 random.shuffle(all_questions)
#                 return all_questions
            
#             # Shuffle the list of all questions and select a random sample
#             random.shuffle(all_questions)
#             return all_questions[:NUM_QUESTIONS_TO_ASK]
            
#     except FileNotFoundError:
#         st.error("The 'questions.json' file was not found. Please make sure it's in the same directory as the app.")
#         return []

# # Helper function to save team details to a CSV file
# def save_team_details(team_name, member1, member2, member3, college_name):
#     file_exists = os.path.exists('teams.csv')
#     with open('teams.csv', 'a', newline='') as file:
#         writer = csv.writer(file)
#         if not file_exists:
#             writer.writerow(['Timestamp', 'Team Name', 'Member 1', 'Member 2', 'Member 3', 'College Name'])
#         timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
#         writer.writerow([timestamp, team_name, member1, member2, member3, college_name])

# # Helper function to save score to a CSV file
# def save_score(team_name, score, total_questions):
#     file_exists = os.path.exists('scores.csv')
#     with open('scores.csv', 'a', newline='') as file:
#         writer = csv.writer(file)
#         if not file_exists:
#             writer.writerow(['Timestamp', 'Team Name', 'Score', 'Total Questions'])
#         timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
#         writer.writerow([timestamp, team_name, score, total_questions])

# # --- APP LOGIC ---

# # Initialize session state variables to manage the user's flow through the app
# if 'page' not in st.session_state:
#     st.session_state.page = 'register'
# if 'questions' not in st.session_state:
#     st.session_state.questions = load_questions()
# if 'answers' not in st.session_state:
#     st.session_state.answers = {}
# if 'quiz_submitted' not in st.session_state:
#     st.session_state.quiz_submitted = False
# if 'team_details' not in st.session_state:
#     st.session_state.team_details = {}

# # --- PAGE 1: REGISTRATION ---
# if st.session_state.page == 'register':
#     st.title("Quiz Competition Registration")

#     with st.form("registration_form"):
#         team_name = st.text_input("Team Name", key="team_name")
#         member1 = st.text_input("Team Member 1 Name", key="member1")
#         member2 = st.text_input("Team Member 2 Name (Optional)", key="member2")
#         member3 = st.text_input("Team Member 3 Name (Optional)", key="member3")
#         college_name = st.text_input("College Name", key="college_name")
        
#         submitted = st.form_submit_button("Start Quiz")
        
#         if submitted:
#             if not team_name or not member1 or not college_name:
#                 st.warning("Please fill in all required fields (Team Name, Member 1, College Name).")
#             else:
#                 st.session_state.team_details = {
#                     "name": team_name,
#                     "m1": member1,
#                     "m2": member2,
#                     "m3": member3,
#                     "college": college_name
#                 }
#                 save_team_details(team_name, member1, member2, member3, college_name)
#                 st.session_state.page = 'quiz'
#                 st.rerun()

# # --- PAGE 2: QUIZ & SUBMISSION ---
# elif st.session_state.page == 'quiz':
#     if not st.session_state.questions:
#         st.warning("No questions loaded. Cannot proceed with the quiz.")
    
#     elif st.session_state.quiz_submitted:
#         st.title(f"Thank You, {st.session_state.team_details['name']}!")
#         st.success("Your submission has been recorded successfully.")
#         st.balloons()
#         st.info("You may now close this window.")
    
#     else:
#         st.title(f"Quiz for Team: {st.session_state.team_details['name']}")
#         st.write(f"Answer all the {len(st.session_state.questions)} questions below and click submit.")

#         with st.form("quiz_form"):
#             for i, q in enumerate(st.session_state.questions):
#                 st.subheader(f"Question {i+1}: {q['question']}")
#                 answer = st.radio("Choose your answer:", q['options'], key=f"q_{i}")
#                 st.session_state.answers[f"q_{i}"] = answer
            
#             submit_quiz = st.form_submit_button("Submit Answers")

#             if submit_quiz:
#                 score = 0
#                 for i, q in enumerate(st.session_state.questions):
#                     if st.session_state.answers.get(f"q_{i}") == q["answer"]:
#                         score += 1
                
#                 save_score(st.session_state.team_details['name'], score, len(st.session_state.questions))
                
#                 st.session_state.quiz_submitted = True
#                 st.rerun()
