import com.sun.management.HotSpotDiagnosticMXBean;
import java.lang.management.ManagementFactory;
import java.lang.management.GarbageCollectorMXBean;
import java.util.stream.Collectors;

public class JEP439_GenerationalZGC {
    public static void main(String[] args) {
        var vm = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);
        var useZGC = vm.getVMOption("UseZGC");
        assert useZGC.getValue().equals("true");
        System.out.println("UseZGC: " + useZGC.getValue());
        var zGenerational = vm.getVMOption("ZGenerational");
        assert zGenerational.getValue().equals("true");
        System.out.println("ZGenerational: " + zGenerational.getValue());
        String collectors = ManagementFactory.getGarbageCollectorMXBeans().stream()
                .map(GarbageCollectorMXBean::getName).sorted().collect(Collectors.joining(", "));
        System.out.println("Collectors: " + collectors);
    }
}
