export function getUniqueDirectMessageMembers(conversationData, userId) {
  if (!conversationData || !Array.isArray(conversationData)) return [];

  const nonGroups = conversationData.filter((c) => !c.isGroup);
  const memberList = nonGroups.flatMap((c) => {
    return (c.user_members || []).filter((m) => {
      return Number(m.id) !== Number(userId);
    });
  });

  const uniqueMap = new Map();
  memberList.forEach((member) => {
    if (member?.id && !uniqueMap.has(member.id)) {
      uniqueMap.set(member.id, member);
    }
  });

  return Array.from(uniqueMap.values());
}

export function filterMembersByName(members, searchQuery) {
  if (!searchQuery.trim()) return members;

  const q = searchQuery.toLowerCase().trim();
  return members.filter((m) => m?.name?.toLowerCase().includes(q));
}

export function toggleSelectedMember(selectedMembers, member) {
  const alreadyExists = selectedMembers.some((item) => item.id === member.id);
  if (alreadyExists) {
    return selectedMembers.filter((item) => item.id !== member.id);
  }
  return [...selectedMembers, member];
}

export function buildCreateGroupFormData(groupDetails, selectedMembers) {
  const formData = new FormData();
  if (groupDetails.group_image instanceof File) {
    formData.append("groupImage", groupDetails.group_image);
  }
  formData.append("groupDescription", groupDetails.description.trim());
  formData.append("groupName", groupDetails.title.trim());
  formData.append("Members", JSON.stringify(selectedMembers));
  return formData;
}

export function getMemberRole(member) {
  return (
    member.conversation_members?.role ||
    member.conversation_members_table?.role ||
    "MEMBER"
  );
}

export function getCurrentUserRole(data, userId) {
  if (!data?.user_members || !userId) return null;
  const currentUser = data.user_members.find(
    (m) => Number(m.id) === Number(userId)
  );
  return getMemberRole(currentUser || {});
}

export function buildGroupUpdateFormData(name, description, imageFile) {
  const formData = new FormData();
  formData.append("name", name.trim());
  formData.append("description", description.trim());
  if (imageFile instanceof File) {
    formData.append("group_image", imageFile);
  }
  return formData;
}
