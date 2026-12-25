"use client";

import { useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, ITEM_STATUS_LABELS, parseCurrencyToCents } from "@/lib/format";
import type { RoomWithStats } from "@/lib/queries";

interface RoomsItemsTabProps {
  rooms: RoomWithStats[];
  onChange: () => void;
}

const ACCENT_OPTIONS = [
  { value: "#F7B7C8", label: "Rosa pastel" },
  { value: "#F9DC75", label: "Amarelo" },
  { value: "#9ED2B2", label: "Verde" },
  { value: "#CBB9F0", label: "Lilás" },
  { value: "#F4A273", label: "Laranja" },
];

const ICON_OPTIONS = [
  { value: "sofa", label: "Sofá" },
  { value: "bed", label: "Cama" },
  { value: "utensils", label: "Cozinha" },
  { value: "washing-machine", label: "Lavanderia" },
  { value: "bath", label: "Banheiro" },
  { value: "sparkles", label: "Decoração" },
  { value: "lamp", label: "Luminária" },
  { value: "home", label: "Casa" },
];

export function RoomsItemsTab({ rooms, onChange }: RoomsItemsTabProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id || "");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Room form state
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [roomDesc, setRoomDesc] = useState("");
  const [roomGoal, setRoomGoal] = useState("1000");
  const [roomImage, setRoomImage] = useState("/images/room-decoracao.jpg");
  const [roomColor, setRoomColor] = useState("#F7B7C8");
  const [roomIcon, setRoomIcon] = useState("home");
  const [roomSort, setRoomSort] = useState("1");

  // Item form state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [showItemForm, setShowItemForm] = useState(false);
  const [itemName, setItemName] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemPrice, setItemPrice] = useState("500");
  const [itemStatus, setItemStatus] = useState("AVAILABLE");

  const activeRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0] || null;

  function openNewRoom() {
    setEditingRoomId(null);
    setRoomName("");
    setRoomDesc("");
    setRoomGoal("1000");
    setRoomImage("/images/room-decoracao.jpg");
    setRoomColor("#F7B7C8");
    setRoomIcon("home");
    setRoomSort(String(rooms.length + 1));
    setShowRoomForm(true);
    setError(null);
  }

  function openEditRoom(room: RoomWithStats) {
    setEditingRoomId(room.id);
    setRoomName(room.name);
    setRoomDesc(room.description);
    setRoomGoal(String(room.goalCents / 100));
    setRoomImage(room.imageUrl);
    setRoomColor(room.accentColor);
    setRoomIcon(room.iconKey);
    setRoomSort(String(room.sortOrder));
    setShowRoomForm(true);
    setError(null);
  }

  async function saveRoom(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const payload = {
      name: roomName,
      description: roomDesc,
      goalCents: parseCurrencyToCents(roomGoal),
      imageUrl: roomImage,
      accentColor: roomColor,
      iconKey: roomIcon,
      sortOrder: Number(roomSort) || 0,
      isActive: true,
    };

    const url = editingRoomId ? `/api/rooms/${editingRoomId}` : "/api/rooms";
    const method = editingRoomId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Não foi possível salvar o cômodo.");
      return;
    }

    setShowRoomForm(false);
    setFeedback(editingRoomId ? "Cômodo atualizado!" : "Novo cômodo criado!");
    if (data.room?.id) setSelectedRoomId(data.room.id);
    onChange();
  }

  async function deleteRoom(id: string, name: string) {
    if (!confirm(`Excluir o cômodo "${name}" e todos os seus itens?`)) return;
    setError(null);
    const res = await fetch(`/api/rooms/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Erro ao excluir cômodo.");
      return;
    }
    setFeedback("Cômodo excluído.");
    setSelectedRoomId("");
    onChange();
  }

  function openNewItem() {
    if (!activeRoom) return;
    setEditingItemId(null);
    setItemName("");
    setItemDesc("");
    setItemPrice("500");
    setItemStatus("AVAILABLE");
    setShowItemForm(true);
    setError(null);
  }

  function openEditItem(item: RoomWithStats["items"][number]) {
    setEditingItemId(item.id);
    setItemName(item.name);
    setItemDesc(item.description || "");
    setItemPrice(String(item.priceCents / 100));
    setItemStatus(item.status);
    setShowItemForm(true);
    setError(null);
  }

  async function saveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!activeRoom) return;
    setError(null);
    setFeedback(null);

    const payload = {
      roomId: activeRoom.id,
      name: itemName,
      description: itemDesc || null,
      priceCents: parseCurrencyToCents(itemPrice),
      status: itemStatus,
    };

    const url = editingItemId ? `/api/items/${editingItemId}` : "/api/items";
    const method = editingItemId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Não foi possível salvar o item.");
      return;
    }

    setShowItemForm(false);
    setFeedback(editingItemId ? "Item atualizado!" : "Item adicionado!");
    onChange();
  }

  async function quickStatusChange(itemId: string, status: string) {
    const res = await fetch(`/api/items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      onChange();
    }
  }

  async function deleteItem(itemId: string, name: string) {
    if (!confirm(`Excluir o item "${name}"?`)) return;
    const res = await fetch(`/api/items/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback("Item excluído.");
      onChange();
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="text-xs font-bold text-[#8B2635] bg-[#FADBE0] rounded-xl px-4 py-2.5">
          {error}
        </p>
      )}
      {feedback && (
        <p className="text-xs font-bold text-[#1E5238] bg-[#E3F5EA] rounded-xl px-4 py-2.5">
          {feedback}
        </p>
      )}

      {/* Barra de cômodos */}
      <div className="editorial-card bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-[#2D232E]">Cômodos</h2>
          <button
            type="button"
            onClick={openNewRoom}
            className="btn-editorial bg-[#9ED2B2] px-4 py-2 text-xs text-[#2D232E]"
          >
            <Plus className="w-4 h-4" />
            Novo cômodo
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {rooms.map((room) => {
            const selected = activeRoom?.id === room.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setSelectedRoomId(room.id)}
                className={`px-4 py-2 rounded-full text-sm font-bold border-2 border-[#2D232E] transition-colors cursor-pointer ${
                  selected ? "shadow-[3px_3px_0_#2D232E]" : "bg-[#FFFBF5] hover:bg-[#F7EFE5]"
                }`}
                style={selected ? { backgroundColor: room.accentColor } : undefined}
              >
                {room.name} ({room.totalItems})
              </button>
            );
          })}
        </div>

        {showRoomForm && (
          <form
            onSubmit={saveRoom}
            className="rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {editingRoomId ? "Editar cômodo" : "Cadastrar cômodo"}
              </h3>
              <button type="button" onClick={() => setShowRoomForm(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Nome do cômodo"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
              />
              <input
                type="text"
                required
                placeholder="Meta em R$ (ex: 4500)"
                value={roomGoal}
                onChange={(e) => setRoomGoal(e.target.value)}
                className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
              />
              <input
                type="number"
                placeholder="Ordem"
                value={roomSort}
                onChange={(e) => setRoomSort(e.target.value)}
                className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Descrição curta"
              value={roomDesc}
              onChange={(e) => setRoomDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Caminho da imagem"
                value={roomImage}
                onChange={(e) => setRoomImage(e.target.value)}
                className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
              />
              <select
                value={roomColor}
                onChange={(e) => setRoomColor(e.target.value)}
                className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
              >
                {ACCENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <select
                value={roomIcon}
                onChange={(e) => setRoomIcon(e.target.value)}
                className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-editorial bg-[#F9DC75] px-5 py-2 text-xs text-[#2D232E]">
              <Save className="w-3.5 h-3.5" />
              Salvar cômodo
            </button>
          </form>
        )}
      </div>

      {/* Itens do cômodo selecionado */}
      {activeRoom && (
        <div className="editorial-card bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6D9CC]">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#2D232E]">
                {activeRoom.name}
              </h3>
              <p className="text-xs font-bold text-[#5F5362]">
                Meta: {formatCurrency(activeRoom.goalCents)} • Arrecadado:{" "}
                {formatCurrency(activeRoom.raisedCents)} ({activeRoom.progressPercent}%)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openEditRoom(activeRoom)}
                className="px-3 py-2 rounded-full border-[1.5px] border-[#2D232E] bg-white hover:bg-[#FEF6D8] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Editar cômodo
              </button>
              <button
                type="button"
                onClick={() => deleteRoom(activeRoom.id, activeRoom.name)}
                className="px-3 py-2 rounded-full border-[1.5px] border-[#8B2635]/40 bg-white hover:bg-[#FADBE0] text-[#8B2635] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir
              </button>
              <button
                type="button"
                onClick={openNewItem}
                className="btn-editorial bg-[#F7B7C8] px-4 py-2 text-xs text-[#2D232E]"
              >
                <Plus className="w-3.5 h-3.5" />
                Novo item
              </button>
            </div>
          </div>

          {showItemForm && (
            <form
              onSubmit={saveItem}
              className="rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-display text-lg font-bold">
                  {editingItemId ? "Editar item" : `Novo item em ${activeRoom.name}`}
                </h4>
                <button type="button" onClick={() => setShowItemForm(false)} className="cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nome do item"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Valor estimado (R$)"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
                />
                <select
                  value={itemStatus}
                  onChange={(e) => setItemStatus(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
                >
                  <option value="AVAILABLE">Disponível</option>
                  <option value="RESERVED">Reservado</option>
                  <option value="RECEIVED">Recebido</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Descrição (opcional)"
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-sm"
              />
              <button type="submit" className="btn-editorial bg-[#9ED2B2] px-5 py-2 text-xs text-[#2D232E]">
                <Save className="w-3.5 h-3.5" />
                Salvar item
              </button>
            </form>
          )}

          <div className="space-y-3">
            {activeRoom.items.map((item) => {
              const meta = ITEM_STATUS_LABELS[item.status] ?? ITEM_STATUS_LABELS.AVAILABLE;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border-[1.5px] border-[#E6D9CC] bg-[#FFFBF5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#2D232E]">{item.name}</span>
                      <span className="text-xs font-bold text-[#246A47]">
                        {formatCurrency(item.priceCents)}
                      </span>
                      <StatusBadge label={meta.label} color={meta.color} bg={meta.bg} />
                    </div>
                    {item.description && (
                      <p className="text-xs text-[#5F5362]">{item.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status de ${item.name}`}
                      value={item.status}
                      onChange={(e) => quickStatusChange(item.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl border-[1.5px] border-[#2D232E] bg-white text-xs font-bold"
                    >
                      <option value="AVAILABLE">Disponível</option>
                      <option value="RESERVED">Reservado</option>
                      <option value="RECEIVED">Recebido</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => openEditItem(item)}
                      className="p-2 rounded-full border border-[#E6D9CC] bg-white hover:bg-[#FEF6D8] cursor-pointer"
                      aria-label={`Editar ${item.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id, item.name)}
                      className="p-2 rounded-full border border-[#E6D9CC] bg-white hover:bg-[#FADBE0] text-[#8B2635] cursor-pointer"
                      aria-label={`Excluir ${item.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
