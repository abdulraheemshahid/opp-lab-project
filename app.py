import streamlit as st
from dashboard import show_dashboard
from member import add_member, load_members, search_member, update_plan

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
            result = add_member(member_id, name, plan)
            if result == "Member added successfully":
                st.success(result)
            else:
                st.error(result)

elif option == "View Members":
    st.title("View Members")
    query = st.text_input("Search by member ID").strip()
    members = load_members()

    if query:
        match = search_member(query)
        if not match:
            st.warning("Member not found")
            st.stop()
        members = [match]

    if not members:
        st.info("No members available")
        st.stop()

    if "notice" in st.session_state:
        st.success(st.session_state.pop("notice"))

    st.dataframe(members, hide_index=True)
    st.subheader("Update membership plan")
    selected = st.selectbox("Member ID", [m["member_id"] for m in members])
    current = search_member(selected)
    plans = ["Monthly", "Quarterly", "Yearly"]
    with st.form("plan-" + selected):
        plan = st.selectbox("New plan", plans, index=plans.index(current["plan"]))
        if st.form_submit_button("Update plan"):
            result = update_plan(selected, plan)
            if result == "Plan updated successfully":
                st.session_state.notice = result
                st.rerun()
            else:
                st.error(result)
