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

    st.title("Register New Member")

    with st.form("registration"):

        member_id = st.text_input("Member ID")
        name = st.text_input("Full Name")

        plan = st.selectbox("Membership Plan",
                            ["Monthly", "Quarterly", "Yearly"])

        submit = st.form_submit_button("Register")

        if submit:
            if member_id.strip() == "" or name.strip() == "":
                st.error("Please fill all fields")
            else:
                st.success("Form validated successfully")

elif option == "View Members":
    st.title("View Members")
    st.info("No members available")