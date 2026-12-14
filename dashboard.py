import streamlit as st
from member import PLANS


def show_dashboard(members):
    st.title("Dashboard")
    columns = st.columns(4)
    columns[0].metric("Total members", len(members))
    for column, plan in zip(columns[1:], PLANS):
        column.metric(plan, sum(m.plan == plan for m in members))

    st.divider()
    st.subheader("Recent registrations")
    if members:
        st.dataframe([m.display() for m in members[-5:][::-1]],
                     hide_index=True)
    else:
        st.info("Choose Register in the sidebar to add your first member.")
