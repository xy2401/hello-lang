import com.sun.management.HotSpotDiagnosticMXBean;
import java.lang.management.ManagementFactory;

public class JEP519_CompactObjectHeaders {
    public static void main(String[] args) {
        var vm = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);
        var useCompactObjectHeaders = vm.getVMOption("UseCompactObjectHeaders");
        assert useCompactObjectHeaders.getValue().equals("true");
        System.out.println("UseCompactObjectHeaders: " + useCompactObjectHeaders.getValue());
        System.out.println("Option origin: " + useCompactObjectHeaders.getOrigin());
    }
}
