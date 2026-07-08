import { Modal, Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { MaxContentWidth, Radii, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { AssignmentWithDetails } from "@/lib/queries/assignments";

const STATUS_LABEL: Record<string, string> = {
  assigned: "Designada",
  completed: "Concluída",
  cancelled: "Cancelada",
};

export function RouteDetailsModal({
  assignment,
  visible,
  onClose,
}: {
  assignment: AssignmentWithDetails | null;
  visible: boolean;
  onClose: () => void;
}) {
  const theme = useTheme();

  if (!assignment) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.backgroundElement }]} onPress={() => {}}>
          <View style={styles.headerRow}>
            <ThemedText type="title">{assignment.route?.title ?? "Rota"}</ThemedText>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <ThemedText type="smallBold">✕</ThemedText>
            </Pressable>
          </View>

          <ThemedText type="small" themeColor="textSecondary" style={styles.subtitle}>
            {assignment.route?.origin} → {assignment.route?.destination}
          </ThemedText>

          <View style={styles.infoBlock}>
            <InfoRow label="Data" value={assignment.date} />
            <InfoRow label="Horário" value={assignment.route?.departure_time?.slice(0, 5)} />
            <InfoRow label="Duração" value={`${assignment.route?.duration_min ?? 0} min`} />
            <InfoRow label="Motorista" value={assignment.driver?.profile?.name ?? "—"} />
            <InfoRow label="Status" value={STATUS_LABEL[assignment.status] ?? assignment.status} />
            <InfoRow label="Tipo" value={assignment.route?.is_fixed ? "Fixa / diária" : "Avulsa"} />
          </View>

          {assignment.route?.description ? (
            <View style={styles.section}>
              <ThemedText type="smallBold">Descrição</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {assignment.route.description}
              </ThemedText>
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <View style={styles.infoRow}>
      <ThemedText type="smallBold" style={styles.infoLabel}>
        {label}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.infoValue}>
        {value ?? "—"}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: Spacing.four,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
    width: "100%",
    alignSelf: "center",
  },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  closeBtn: { padding: Spacing.one },
  subtitle: { marginBottom: Spacing.one },
  infoBlock: { gap: Spacing.one },
  infoRow: { flexDirection: "row", justifyContent: "space-between", gap: Spacing.two },
  infoLabel: { flexShrink: 0 },
  infoValue: { flex: 1, textAlign: "right" },
  section: { gap: Spacing.half, marginTop: Spacing.one },
});
