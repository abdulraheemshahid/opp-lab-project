import streamlit as st

def show_dashboard():

    st.title("🏋️ Gym Management System")
    st.write("Welcome to GymPulse")

    st.divider()

    col1, col2, col3 = st.columns(3)

    col1.metric("Total Members", 0)
    col2.metric("Monthly Members", 0)
    col3.metric("Yearly Members", 0)

    st.divider()

    st.subheader("Recent Members")
    st.info("No members registered yet")