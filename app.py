import streamlit as st
from dashboard import show_dashboard

st.set_page_config(page_title="GymPulse", layout="wide")

st.sidebar.title("GymPulse")

option = st.sidebar.radio("Menu", [
    "Dashboard",
    "Register Member",
    "View Members"
])

if option == "Dashboard":
    show_dashboard()

elif option == "Register Member":
    st.title("Register Member")

elif option == "View Members":
    st.title("View Members")