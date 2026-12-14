import streamlit as st
from member import load_members

def show_dashboard():

    st.title("🏋️ Gym Management System")
    st.write("Welcome to GymPulse")

    st.divider()

    members = load_members()
    columns = st.columns(4)
    columns[0].metric("Total Members", len(members))
    for column, plan in zip(columns[1:], ["Monthly", "Quarterly", "Yearly"]):
        count = sum(m["plan"] == plan for m in members)
        column.metric(plan + " Members", count)

    st.divider()
    st.subheader("Recent Members")
    if members:
        st.dataframe(members[-5:][::-1], hide_index=True)
    else:
        st.info("No members registered yet")
