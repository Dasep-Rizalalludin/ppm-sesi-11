import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  Todo,
  addTodo,
  deleteTodo,
  getTodos,
  initDB,
  updateTodo,
} from "../services/todoService";

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [filter, setFilter] = useState<"all" | "done" | "not_done">("all");

  useEffect(() => {
    (async () => {
      await initDB();
      await reload();
    })();
  }, []);

  async function reload() {
    const data = await getTodos(filter);
    setTodos(data);
  }

  async function handleAddOrUpdate() {
    if (!text.trim()) return;

    if (editingId) {
      await updateTodo(editingId, { text: text.trim() });
      setEditingId(null);
    } else {
      await addTodo(text.trim());
    }

    setText("");
    await reload();
  }

  function startEdit(item: Todo) {
    setEditingId(item.id ?? null);
    setText(item.text);
  }

  function cancelEdit() {
    setEditingId(null);
    setText("");
  }

  async function handleToggle(item: Todo) {
    await updateTodo(item.id!, { done: item.done ? 0 : 1 });
    await reload();
  }

  function confirmDelete(item: Todo) {
    Alert.alert("Hapus Todo", "Yakin ingin menghapus?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          await deleteTodo(item.id!);
          await reload();
        },
      },
    ]);
  }

  function renderItem({ item }: { item: Todo }) {
    return (
      <View style={styles.card}>
        <TouchableOpacity style={{ flex: 1 }} onPress={() => handleToggle(item)}>
          <Text style={[styles.cardText, item.done === 1 && styles.cardDone]}>
            {item.text}
          </Text>

          {item.completed_at ? (
            <Text style={styles.completedAt}>Selesai: {item.completed_at}</Text>
          ) : null}
        </TouchableOpacity>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.iconButton} onPress={() => startEdit(item)}>
            <Ionicons name="pencil" size={20} color="#28a745" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconButton} onPress={() => confirmDelete(item)}>
            <Ionicons name="trash" size={20} color="#dc3545" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Todo Manager</Text>

      {/* INPUT */}
      <View style={styles.inputBox}>
        <TextInput
          placeholder={editingId ? "Edit todo..." : "Tambah todo baru..."}
          value={text}
          onChangeText={setText}
          style={styles.input}
        />

        <View style={{ flexDirection: "row", marginTop: 10 }}>
          <TouchableOpacity style={styles.btnPrimary} onPress={handleAddOrUpdate}>
            <Text style={styles.btnPrimaryText}>
              {editingId ? "Simpan" : "Tambah"}
            </Text>
          </TouchableOpacity>

          {editingId && (
            <TouchableOpacity style={styles.btnCancel} onPress={cancelEdit}>
              <Text style={styles.btnCancelText}>Batal</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* FILTER TABS */}
      <View style={styles.tabRow}>
        {[
          { key: "all", label: "Semua" },
          { key: "done", label: "Selesai" },
          { key: "not_done", label: "Belum" },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            onPress={() => {
              setFilter(t.key as any);
              reload();
            }}
            style={[
              styles.tab,
              filter === t.key && styles.tabActive,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                filter === t.key && styles.tabTextActive,
              ]}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* LIST */}
      <FlatList
        data={todos}
        keyExtractor={(i) => String(i.id)}
        renderItem={renderItem}
        ListEmptyComponent={() => (
          <Text style={{ textAlign: "center", marginTop: 20, color: "#666" }}>
            Tidak ada todo.
          </Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f6f7fb" },

  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
    color: "#222",
    textAlign: "center",
  },

  inputBox: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },

  btnPrimary: {
    flex: 1,
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginRight: 6,
  },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  btnCancel: {
    backgroundColor: "#777",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    flex: 1,
    marginLeft: 6,
  },
  btnCancelText: { color: "white", fontWeight: "600" },

  /** TABS */
  tabRow: {
    flexDirection: "row",
    backgroundColor: "#e4e6eb",
    borderRadius: 12,
    padding: 4,
    marginBottom: 15,
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  tabActive: {
    backgroundColor: "#007bff",
  },

  tabText: { color: "#555", fontWeight: "600" },
  tabTextActive: { color: "#fff" },

  /** CARD ITEM */
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },

  cardText: { fontSize: 16, color: "#333", fontWeight: "500" },
  cardDone: { textDecorationLine: "line-through", color: "#999" },

  completedAt: {
    fontSize: 12,
    color: "#777",
    marginTop: 4,
  },

  actionRow: {
    flexDirection: "row",
    marginLeft: 10,
  },

  iconButton: {
    padding: 6,
    marginHorizontal: 2,
  },

  iconEdit: { fontSize: 20 },
  iconDelete: { fontSize: 20 },
});
