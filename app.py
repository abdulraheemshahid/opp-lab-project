from threading import Lock
import streamlit as st
from dashboard import show_dashboard
from member import PLANS, load_members, find_member, register_member, update_plan

st.set_page_config(page_title="GymPulse", page_icon="🏋️", layout="wide")


@st.cache_resource
def file_lock():
    return Lock()


def submit(action, message, *values):
    try:
        with file_lock():
            action(*values)
    except (ValueError, OSError, TypeError) as error:
        st.error(str(error))
    else:
        st.session_state.notice = message
        st.rerun()


st.sidebar.title("GymPulse")
page = st.sidebar.radio("Workspace", ["Dashboard", "Register", "Members"])
st.sidebar.divider()
st.sidebar.caption("OOP Lab · Week 3")
try:
    members = load_members()
except (ValueError, TypeError, OSError):
    st.error("Cannot read data/members.json. Check the file before continuing.")
    st.stop()

if "notice" in st.session_state:
    st.success(st.session_state.pop("notice"))

if page == "Dashboard":
    show_dashboard(members)

elif page == "Register":
    st.title("Register a member")
    with st.form("registration"):
        left, right = st.columns(2)
        member_id = left.text_input("Member ID", placeholder="M001")
        name = right.text_input("Full name", placeholder="Sara Khan")
        plan = st.selectbox("Membership plan", PLANS)
        if st.form_submit_button("Register member", type="primary"):
            submit(register_member, "Member registered.", member_id, name, plan)

else:
    st.title("Members")
    query = st.text_input("Search by member ID", placeholder="Enter an exact ID").strip()
    match = find_member(members, query)
    if not members:
        st.info("Register a member to get started.")
    elif query and not match:
        st.warning("No member found for this ID.")
    else:
        visible = [match] if query else members
        st.dataframe([m.display() for m in visible],
                     hide_index=True)
        st.subheader("Update membership")
        selected = st.selectbox("Member ID", [m.member_id for m in visible])
        member = find_member(members, selected)
        st.text(f"{member.name} · Current plan: {member.plan}")
        with st.form("change-" + selected):
            new_plan = st.selectbox("New plan", PLANS, index=PLANS.index(member.plan), key="plan-" + selected + member.plan)
            if st.form_submit_button("Update plan", type="primary"):
                submit(update_plan, "Plan updated.", selected, new_plan)
